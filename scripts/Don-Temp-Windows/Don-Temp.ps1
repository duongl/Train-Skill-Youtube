#requires -Version 5.1
[CmdletBinding()]
param([switch]$Console)

$ErrorActionPreference = 'Stop'
$script:LocalRoot = [Environment]::GetFolderPath('LocalApplicationData')
$script:BlockMask = [IO.FileAttributes]::ReadOnly -bor [IO.FileAttributes]::Hidden -bor
    [IO.FileAttributes]::System -bor [IO.FileAttributes]::ReparsePoint -bor [IO.FileAttributes]::Offline

function Get-TempRoot {
    if (!$script:LocalRoot -or ![IO.Path]::IsPathRooted($script:LocalRoot)) {
        throw 'Không xác định được thư mục dữ liệu cá nhân.'
    }
    $path = [IO.Path]::Combine($script:LocalRoot,'Temp')
    $dir = [IO.DirectoryInfo]::new($path)
    if (!$dir.Exists) { throw 'Không tìm thấy thư mục Temp cá nhân.' }
    for ($p = $dir; $null -ne $p; $p = $p.Parent) {
        if ($p.Attributes -band [IO.FileAttributes]::ReparsePoint) {
            throw 'Đường dẫn có liên kết. Đã dừng để bảo vệ dữ liệu.'
        }
    }
    return $dir.FullName
}

function Format-Size([long]$Bytes) {
    if ($Bytes -ge 1GB) { return ('{0:N2} GiB' -f ($Bytes / 1GB)) }
    if ($Bytes -ge 1MB) { return ('{0:N2} MiB' -f ($Bytes / 1MB)) }
    if ($Bytes -ge 1KB) { return ('{0:N1} KiB' -f ($Bytes / 1KB)) }
    return "$Bytes B"
}

function Test-TempFile([IO.FileInfo]$File, [string]$Root, [datetime]$Limit) {
    $File.Refresh()
    return ($File.Exists -and $File.DirectoryName -eq $Root -and $File.Extension -eq '.tmp' -and
        !($File.Attributes -band $script:BlockMask) -and $File.LastWriteTimeUtc -lt $Limit -and
        $File.CreationTimeUtc -lt $Limit)
}

function Find-TempFiles {
    $root = Get-TempRoot
    $limit = [DateTime]::UtcNow.AddDays(-7)
    $folder = [IO.DirectoryInfo]::new($root)
    foreach ($file in $folder.EnumerateFiles('*.tmp',[IO.SearchOption]::TopDirectoryOnly)) {
        if (Test-TempFile $file $root $limit) {
            [pscustomobject]@{
                Name = $file.Name
                Length = $file.Length
                Size = Format-Size $file.Length
                Changed = $file.LastWriteTime.ToString('dd/MM/yyyy  HH:mm')
                WriteTicks = $file.LastWriteTimeUtc.Ticks
                CreatedTicks = $file.CreationTimeUtc.Ticks
            }
        }
    }
}

function Get-TotalSize([array]$Rows) {
    [long]$sum = 0
    foreach ($row in $Rows) { $sum += $row.Length }
    return $sum
}

# Called only for the previously displayed selection after explicit confirmation.
function Remove-ReviewedFiles([array]$Rows) {
    $root = Get-TempRoot
    $limit = [DateTime]::UtcNow.AddDays(-7)
    $skipped = [Collections.Generic.List[string]]::new()
    $count = 0
    [long]$bytes = 0
    foreach ($row in $Rows) {
        try {
            if ($row.Name -ne [IO.Path]::GetFileName($row.Name) -or $row.Name.Contains(':')) {
                throw 'Tên tệp không hợp lệ'
            }
            $file = [IO.FileInfo]::new([IO.Path]::Combine($root,$row.Name))
            if ((Get-TempRoot) -ne $root -or !(Test-TempFile $file $root $limit) -or
                $file.Length -ne $row.Length -or $file.LastWriteTimeUtc.Ticks -ne $row.WriteTicks -or
                $file.CreationTimeUtc.Ticks -ne $row.CreatedTicks) { throw 'Tệp đã thay đổi' }
            # Skip a file in use even if its owner permits deletion.
            $handle = $file.Open([IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]::None)
            $handle.Dispose()
            [IO.File]::Delete($file.FullName)
            $bytes += $row.Length
            $count++
        } catch { $skipped.Add($row.Name) }
    }
    return [pscustomobject]@{ Count=$count; Bytes=$bytes; Skipped=$skipped.ToArray() }
}

function Format-Result($Result) {
    return ('Đã xóa {0} tệp  ·  {1}  ·  Bỏ qua {2} tệp' -f $Result.Count,(Format-Size $Result.Bytes),$Result.Skipped.Count)
}

function Show-ConsoleMenu {
    $rows = @()
    Write-Host 'DỌN TỆP TẠM  /  Chỉ tệp .tmp cũ hơn 7 ngày' -ForegroundColor Cyan
    Write-Host (Get-TempRoot)
    while ($true) {
        Write-Host '[1] Quét   [2] Xem danh sách   [3] Dọn tệp   [0] Thoát' -ForegroundColor Cyan
        $key = [Console]::ReadKey($true).KeyChar
        if ($key -eq '0') { return }
        if ($key -eq '1') {
            $rows = @(Find-TempFiles)
            Write-Host ("Tìm thấy {0} tệp, tổng cộng {1}" -f $rows.Count,(Format-Size (Get-TotalSize $rows))) -ForegroundColor Green
        } elseif ($key -eq '2' -or $key -eq '3') {
            if (!$rows.Count) { Write-Host 'Danh sách trống. Nhấn 1 để quét.'; continue }
            if ($key -eq '2') {
                $rows | Format-Table @{l='Tên tệp';e={$_.Name}},@{l='Sửa lần cuối';e={$_.Changed}},@{l='Dung lượng';e={$_.Size}} -Wrap | Out-Host
            } elseif ((Read-Host "Xóa vĩnh viễn $($rows.Count) tệp? Gõ XOA để xác nhận, Enter để hủy") -ceq 'XOA') {
                $result = Remove-ReviewedFiles $rows
                Write-Host (Format-Result $result) -ForegroundColor Green
                $rows = @()
            } else { Write-Host 'Đã hủy. Chưa xóa tệp nào.' }
        }
    }
}

function New-CleanerWindow {
    Add-Type -AssemblyName PresentationFramework
    [xml]$markup = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
    Title="Dọn tệp tạm" Width="790" Height="605" MinWidth="670" MinHeight="480"
    WindowStartupLocation="CenterScreen" Background="#F2F6F8" FontFamily="Segoe UI"
    FontSize="14" Foreground="#183140" UseLayoutRounding="True" TextOptions.TextFormattingMode="Display">
  <Window.Resources>
    <Style TargetType="Button">
      <Setter Property="FontWeight" Value="SemiBold"/>
      <Setter Property="Padding" Value="18,9"/>
      <Setter Property="Background" Value="#DFEAEE"/>
      <Setter Property="Foreground" Value="#193A49"/>
      <Setter Property="Cursor" Value="Hand"/>
      <Setter Property="Template">
        <Setter.Value>
          <ControlTemplate TargetType="Button">
            <Border x:Name="Face" Background="{TemplateBinding Background}" CornerRadius="8" Padding="{TemplateBinding Padding}">
              <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
            </Border>
            <ControlTemplate.Triggers>
              <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="Face" Property="Opacity" Value="0.84"/></Trigger>
              <Trigger Property="IsPressed" Value="True"><Setter TargetName="Face" Property="Opacity" Value="0.69"/></Trigger>
              <Trigger Property="IsEnabled" Value="False"><Setter TargetName="Face" Property="Opacity" Value="0.42"/></Trigger>
            </ControlTemplate.Triggers>
          </ControlTemplate>
        </Setter.Value>
      </Setter>
    </Style>
  </Window.Resources>
  <Grid Background="#F2F6F8">
    <Grid.RowDefinitions>
      <RowDefinition Height="Auto"/><RowDefinition Height="Auto"/>
      <RowDefinition Height="*"/><RowDefinition Height="Auto"/>
    </Grid.RowDefinitions>
    <Border Background="#112E3C" Padding="25,20">
      <DockPanel>
        <Border Width="46" Height="46" Background="#204956" CornerRadius="12" Margin="0,0,15,0">
          <Path Stroke="#64EDC9" StrokeThickness="2" StrokeLineJoin="Round" StrokeStartLineCap="Round"
            StrokeEndLineCap="Round" VerticalAlignment="Center" HorizontalAlignment="Center"
            Data="M2,6 H11 L14,10 H28 V26 H2 Z M9,18 L13,22 L21,14"/>
        </Border>
        <Button DockPanel.Dock="Right" Name="Scan" Content="Quét tệp tạm" Background="#70EAC9" Foreground="#103C37" VerticalAlignment="Center"/>
        <StackPanel VerticalAlignment="Center">
          <TextBlock Text="Dọn tệp tạm" Foreground="White" FontSize="24" FontWeight="SemiBold"/>
          <TextBlock Text="Chỉ quét tệp .tmp cũ hơn 7 ngày trong thư mục Temp cá nhân" Foreground="#C2D9E3" FontSize="13" TextWrapping="Wrap"/>
        </StackPanel>
      </DockPanel>
    </Border>
    <Border Grid.Row="1" Background="White" CornerRadius="11" Margin="24,18,24,14" Padding="20,14">
      <Grid>
        <Grid.ColumnDefinitions><ColumnDefinition/><ColumnDefinition/><ColumnDefinition/></Grid.ColumnDefinitions>
        <StackPanel><TextBlock Text="Tệp có thể dọn" Foreground="#546D7C"/><TextBlock Name="Total" Text="—" FontSize="23" FontWeight="SemiBold"/></StackPanel>
        <Border Grid.Column="1" BorderBrush="#DBE6EA" BorderThickness="1,0,1,0" Padding="20,0">
          <StackPanel><TextBlock Text="Đã chọn" Foreground="#546D7C"/><TextBlock Name="Selected" Text="0" FontSize="23" FontWeight="SemiBold"/></StackPanel>
        </Border>
        <StackPanel Grid.Column="2" Margin="20,0,0,0"><TextBlock Text="Dung lượng đã chọn" Foreground="#546D7C"/><TextBlock Name="Amount" Text="0 B" FontSize="23" FontWeight="SemiBold" Foreground="#007663"/></StackPanel>
      </Grid>
    </Border>
    <Grid Grid.Row="2" Margin="24,0,24,14">
      <Grid.RowDefinitions><RowDefinition Height="Auto"/><RowDefinition Height="*"/></Grid.RowDefinitions>
      <DockPanel Margin="0,0,0,10">
        <CheckBox Name="All" Content="Chọn tất cả" IsEnabled="False" DockPanel.Dock="Right" VerticalContentAlignment="Center" Margin="12,0,0,0"/>
        <TextBlock Name="Folder" FontSize="13" Foreground="#496777" TextTrimming="CharacterEllipsis" VerticalAlignment="Center"/>
      </DockPanel>
      <Border Grid.Row="1" Background="White" BorderBrush="#DBE6EA" BorderThickness="1" CornerRadius="10" Padding="3">
        <Grid>
          <DataGrid Name="Files" AutoGenerateColumns="False" Background="White" BorderThickness="0" CanUserAddRows="False" CanUserDeleteRows="False"
              CanUserReorderColumns="False" CanUserResizeRows="False" IsReadOnly="True" HeadersVisibility="Column" GridLinesVisibility="Horizontal"
              HorizontalGridLinesBrush="#EDF2F4" RowHeight="35" SelectionMode="Extended" SelectionUnit="FullRow" FontSize="13"
              ScrollViewer.HorizontalScrollBarVisibility="Disabled">
            <DataGrid.ColumnHeaderStyle>
              <Style TargetType="DataGridColumnHeader"><Setter Property="Background" Value="#E8F0F3"/>
                <Setter Property="Foreground" Value="#385465"/><Setter Property="FontWeight" Value="SemiBold"/><Setter Property="Padding" Value="9,8"/>
              </Style>
            </DataGrid.ColumnHeaderStyle>
            <DataGrid.CellStyle>
              <Style TargetType="DataGridCell"><Setter Property="Padding" Value="8,0"/><Setter Property="BorderThickness" Value="0"/>
                <Setter Property="Template"><Setter.Value><ControlTemplate TargetType="DataGridCell">
                  <Border Background="{TemplateBinding Background}" Padding="8,0"><ContentPresenter VerticalAlignment="Center"/></Border>
                </ControlTemplate></Setter.Value></Setter>
              </Style>
            </DataGrid.CellStyle>
            <DataGrid.Columns>
              <DataGridTextColumn Header="Tên tệp" Width="350" MinWidth="175" Binding="{Binding Name}">
                <DataGridTextColumn.ElementStyle>
                  <Style TargetType="TextBlock"><Setter Property="TextTrimming" Value="CharacterEllipsis"/><Setter Property="ToolTip" Value="{Binding Name}"/></Style>
                </DataGridTextColumn.ElementStyle>
              </DataGridTextColumn>
              <DataGridTextColumn Header="Sửa lần cuối" Width="172" Binding="{Binding Changed}" SortMemberPath="WriteTicks"/>
              <DataGridTextColumn Header="Dung lượng" Width="118" Binding="{Binding Size}" SortMemberPath="Length"/>
            </DataGrid.Columns>
          </DataGrid>
          <StackPanel Name="Empty" VerticalAlignment="Center" HorizontalAlignment="Center" Margin="0,32,0,0">
            <Path Data="M2,10 A8,8 0 1 0 18,10 A8,8 0 1 0 2,10 M16,16 L23,23" Stroke="#008474" StrokeThickness="2.4"
               StrokeEndLineCap="Round" HorizontalAlignment="Center" Margin="0,0,0,9"/>
            <TextBlock Name="Headline" Text="Sẵn sàng kiểm tra" FontWeight="SemiBold" FontSize="16" HorizontalAlignment="Center"/>
            <TextBlock Name="Hint" Text="Bấm Quét tệp tạm để xem danh sách trước khi chọn." Foreground="#556D7B" HorizontalAlignment="Center" Margin="0,4,0,0"/>
          </StackPanel>
        </Grid>
      </Border>
    </Grid>
    <Border Grid.Row="3" Background="White" Padding="24,15" BorderBrush="#DBE6EA" BorderThickness="0,1,0,0">
      <DockPanel>
        <Button Name="Delete" Content="Xóa tệp đã chọn" DockPanel.Dock="Right" Background="#007963" Foreground="White" IsEnabled="False"/>
        <Button Name="Quit" Content="Đóng" DockPanel.Dock="Right" Margin="0,0,10,0"/>
        <TextBlock Name="Status" Text="Chưa xóa tệp nào." Foreground="#405F70" VerticalAlignment="Center" TextWrapping="Wrap" Margin="0,0,12,0"/>
      </DockPanel>
    </Border>
    <Grid Grid.RowSpan="4" Name="Overlay" Background="#980C2634" Visibility="Collapsed">
      <Border Background="White" HorizontalAlignment="Center" VerticalAlignment="Center" Width="435" Padding="25" CornerRadius="15">
        <StackPanel>
          <TextBlock Text="Xóa vĩnh viễn tệp đã chọn?" FontSize="21" FontWeight="SemiBold"/>
          <TextBlock Name="Warning" TextWrapping="Wrap" Margin="0,12,0,22" Foreground="#415F70"/>
          <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
            <Button Name="Cancel" Content="Hủy" Margin="0,0,10,0"/>
            <Button Name="Confirm" Content="Xóa vĩnh viễn" Background="#B93835" Foreground="White"/>
          </StackPanel>
        </StackPanel>
      </Border>
    </Grid>
  </Grid>
</Window>
"@
    $ui = [Windows.Markup.XamlReader]::Load([Xml.XmlNodeReader]::new($markup))
    $script:controls = @{}
    foreach ($key in 'Scan','Total','Selected','Amount','All','Folder','Files','Empty','Headline','Hint','Quit','Delete','Status','Overlay','Warning','Cancel','Confirm') {
        $script:controls[$key] = $ui.FindName($key)
    }
    $script:controls.Folder.Text = Get-TempRoot
    $script:controls.Folder.ToolTip = $script:controls.Folder.Text
    $script:controls.Scan.Add_Click({ Update-CleanerList })
    $script:controls.Files.Add_SizeChanged({
        $this.Columns[0].Width = [Windows.Controls.DataGridLength]::new([Math]::Max(175.0, $this.ActualWidth - 310.0))
    })
    $script:controls.Files.Add_SelectionChanged({ Update-Selection })
    $script:controls.All.Add_Click({
        if ($script:controls.All.IsChecked) { $script:controls.Files.SelectAll() }
        else { $script:controls.Files.UnselectAll() }
    })
    $script:controls.Quit.Add_Click({ [Windows.Window]::GetWindow($this).Close() })
    $script:controls.Delete.Add_Click({ Show-Review })
    $script:controls.Cancel.Add_Click({ Close-Review })
    $script:controls.Confirm.Add_Click({ Invoke-ReviewedCleanup })
    $ui.Add_PreviewKeyDown({
        param($sender,$eventArgs)
        if ($eventArgs.Key -eq 'Escape' -and $script:controls.Overlay.IsVisible) {
            Close-Review
            $eventArgs.Handled = $true
        }
    })
    return $ui
}

function Update-Selection {
    $c = $script:controls
    $selection = @($c.Files.SelectedItems)
    $size = Get-TotalSize $selection
    $c.Selected.Text = [string]$selection.Count
    $c.Amount.Text = Format-Size $size
    $c.Delete.IsEnabled = $selection.Count -gt 0
    $c.All.IsChecked = $selection.Count -gt 0 -and $selection.Count -eq $c.Files.Items.Count
}

function Update-CleanerList {
    $c = $script:controls
    $c.Files.ItemsSource = $null
    $c.Scan.Content = 'Quét lại'
    try {
        $rows = @(Find-TempFiles | Sort-Object Length -Descending)
        $c.Files.ItemsSource = $rows
        $c.Total.Text = [string]$rows.Count
        $c.All.IsEnabled = $rows.Count -gt 0
        if ($rows.Count) {
            $c.Empty.Visibility = 'Collapsed'
            $c.Status.Text = 'Giữ Ctrl để chọn nhiều dòng. Dùng Shift để chọn một dãy.'
        } else {
            $c.Empty.Visibility = 'Visible'
            $c.Headline.Text = 'Không có tệp cần dọn'
            $c.Hint.Text = 'Không tìm thấy tệp .tmp đáp ứng đủ điều kiện.'
            $c.Status.Text = 'Đã quét xong thư mục Temp cá nhân.'
        }
    } catch {
        $c.Total.Text = '—'
        $c.All.IsEnabled = $false
        $c.Empty.Visibility = 'Visible'
        $c.Headline.Text = 'Không thể quét thư mục'
        $c.Hint.Text = 'Hãy kiểm tra quyền đọc thư mục Temp rồi thử lại.'
        $c.Status.Text = 'Đã dừng quét.'
    }
    Update-Selection
}

function Show-Review {
    $c = $script:controls
    $script:pending = @($c.Files.SelectedItems)
    if (!$script:pending.Count) { return }
    $amount = Format-Size (Get-TotalSize $script:pending)
    $c.Warning.Text = "Bạn đã chọn $($script:pending.Count) tệp ($amount). Tệp sẽ bị xóa trực tiếp và không được chuyển vào Thùng rác."
    foreach ($name in 'Scan','All','Files','Delete','Quit') { $c[$name].IsEnabled = $false }
    $c.Overlay.Visibility = 'Visible'
    [void]$c.Cancel.Focus()
}

function Close-Review {
    $c = $script:controls
    $script:pending = @()
    $c.Overlay.Visibility = 'Collapsed'
    foreach ($name in 'Scan','All','Files','Quit') { $c[$name].IsEnabled = $true }
    $c.Status.Text = 'Đã hủy. Không có tệp nào bị xóa trong lần này.'
    Update-Selection
    [void]$c.Files.Focus()
}

function Invoke-ReviewedCleanup {
    if (!$script:pending.Count -or $script:controls.Overlay.Visibility -ne 'Visible') { return }
    $reviewed = $script:pending
    Close-Review
    try {
        $result = Remove-ReviewedFiles $reviewed
        Update-CleanerList
        $script:controls.Status.Text = Format-Result $result
    } catch {
        Update-CleanerList
        $script:controls.Status.Text = 'Không thể dọn tệp. Kiểm tra lại thư mục Temp.'
    }
}

if ($MyInvocation.InvocationName -ne '.') {
    if ($Console) { Show-ConsoleMenu }
    else {
        try {
            $window = New-CleanerWindow
            [void]$window.ShowDialog()
        } catch {
            Write-Host 'Không thể mở giao diện. Hãy kiểm tra thư mục Temp hoặc thử Don-Temp.cmd /menu.' -ForegroundColor Yellow
            Write-Host $_.Exception.Message
            exit 1
        }
    }
}
