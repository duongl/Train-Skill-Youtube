# Install dedicated CUDA GPU virtual environment for tools/OmniVoice (Windows RTX GPU)
param(
    [string]$OmniDir = "C:\Users\ASUS\Downloads\Train Skill Youtube\tools\OmniVoice",
    [string]$CudaTag = "cu128"
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path $OmniDir)) {
    Write-Host "Cloning k2-fsa/OmniVoice into $OmniDir ..."
    git clone --depth 1 https://github.com/k2-fsa/OmniVoice.git $OmniDir
}

$VenvDir = Join-Path $OmniDir ".venv"
$VenvPy  = Join-Path $VenvDir "Scripts\python.exe"

if (-not (Test-Path $VenvPy)) {
    Write-Host "Creating Python virtual environment at $VenvDir ..."
    python -m venv $VenvDir
}

Write-Host "Upgrading pip ..."
& $VenvPy -m pip install --upgrade pip

Write-Host "Installing PyTorch + torchaudio ($CudaTag) ..."
& $VenvPy -m pip install torch torchaudio --extra-index-url "https://download.pytorch.org/whl/$CudaTag"

Write-Host "Installing OmniVoice in editable mode ..."
& $VenvPy -m pip install -e $OmniDir

Write-Host "Verifying CUDA & OmniVoice ..."
& $VenvPy -c "import torch, omnivoice; print('PyTorch:', torch.__version__, '| CUDA:', torch.cuda.is_available(), '| Device:', torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'CPU')"
Write-Host "DONE! OmniVoice GPU environment is ready at $VenvPy"
