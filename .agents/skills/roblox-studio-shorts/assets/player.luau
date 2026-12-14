-- Local playtest only. The scene, faces and camera keys are embedded in the place.
local RunService = game:GetService("RunService")
local Lighting = game:GetService("Lighting")
local Http = game:GetService("HttpService")
local player = game:GetService("Players").LocalPlayer
local guiParent = player:WaitForChild("PlayerGui")
local camera = workspace.CurrentCamera
local function read(name)
    local folder = script:WaitForChild(tostring(name))
    local chunks = {}
    for i = 1, #folder:GetChildren() do
        chunks[i] = folder:WaitForChild(tostring(i)).Value
    end
    return Http:JSONDecode(table.concat(chunks))
end
local timing = read("Timing")
local function cf(a)
    return CFrame.new(table.unpack(a))
end
local gui = Instance.new("ScreenGui")
gui.Name = "Captions"
gui.IgnoreGuiInset = true
gui.ResetOnSpawn = false
gui.Parent = guiParent
local function text(parent,content)
    local t = Instance.new("TextLabel")
    t.Size = UDim2.fromScale(1,1)
    t.BackgroundTransparency = 1
    t.Font = Enum.Font.BuilderSansExtraBold
    t.TextColor3 = Color3.new(1,1,1)
    t.TextScaled = true
    t.Text = content
    t.Parent = parent
    return t
end
local sub = text(gui,"")
sub.Position = UDim2.fromScale(.095,.693)
sub.Size = UDim2.fromScale(.75,.063)
local stroke = Instance.new("UIStroke")
stroke.Thickness = math.max(2,camera.ViewportSize.Y*.0036)
stroke.Color = Color3.fromRGB(20,16,28)
stroke.Parent = sub
local dark = Color3.fromRGB(33,20,30)
local function oval(parent,x,y,w,h,color)
    local f = Instance.new("Frame")
    f.AnchorPoint = Vector2.new(.5,.5)
    f.Position = UDim2.fromScale(x,y)
    f.Size = UDim2.fromScale(w,h)
    f.BackgroundColor3 = color
    f.BorderSizePixel = 0
    Instance.new("UICorner",f).CornerRadius = UDim.new(1,0)
    f.Parent = parent
    return f
end
local function artwork(p,row)
    local face = Instance.new("SurfaceGui")
    face.Face = Enum.NormalId.Back
    face.CanvasSize = Vector2.new(700,700*row[4][2]/row[4][1])
    face.LightInfluence = .15
    face.Parent = p
    if not row[7] then
        local sign = text(face,row[6])
        sign.Position = UDim2.fromScale(.05,.1)
        sign.Size = UDim2.fromScale(.9,.8)
        sign.TextColor3 = Color3.fromHex(row[9])
        return
    end
    p.Transparency = 1
    p.CastShadow = false
    local eyes = {}
    for i,j in ipairs({-1,1}) do
        local eye = oval(face,.5+.228*j,.43,.26,.347,dark)
        oval(eye,.5,.5,.91,.91,Color3.new(1,1,1))
        local iris = oval(eye,.5,.53,.29,.56,dark)
        oval(iris,.32,.24,.31,.21,Color3.new(1,1,1))
        local brow = oval(face,.5+.228*j,.17,.22,.032,dark)
        eyes[i] = {eye,brow}
    end
    local mouth = oval(face,.5,.802,.22,.065,dark)
    local tongue = oval(mouth,.5,.77,.61,.29,Color3.fromRGB(250,114,122))
    return function(mood,talking,blink)
        for i,pair in ipairs(eyes) do
            pair[1].Size = UDim2.fromScale(.26,blink and .035 or (mood=="wow" and .41 or .34))
            pair[2].Rotation = (i*2-3)*(mood=="sad" and 21 or -11)
        end
        mouth.Size = UDim2.fromScale(mood=="grin" and .29 or .18,talking and .2 or .052)
        tongue.Visible = talking
    end
end
local function build(row)
    local p = Instance.new("Part")
    p.Name = "Part"..row[1]
    p.Anchored = true
    p.CanCollide = false
    p.CanTouch = false
    p.TopSurface = Enum.SurfaceType.Smooth
    p.BottomSurface = Enum.SurfaceType.Smooth
    local offset = CFrame.identity
    if row[2]=="Ball" and row[8]~="Grass" then
        -- PartType.Ball forces equal axes. Preserve the separate bread layers and hair silhouettes.
        local m = Instance.new("SpecialMesh")
        m.MeshType = Enum.MeshType.Sphere
        m.Parent = p
    else
        p.Shape = Enum.PartType[row[2]]
    end
    if row[2]=="Wedge" then offset=CFrame.Angles(math.pi/2,0,0) end
    p.Color = Color3.fromHex(row[3])
    p.Material = Enum.Material[row[8]]
    local surface = {
        ["#9e4e29"]="WoodPlanks",["#b94829"]="Brick",["#73331e"]="Wood",
        ["#371a20"]="WoodPlanks",["#163344"]="Metal",["#914329"]="Wood",
        ["#b42b28"]="Fabric",["#a93730"]="Fabric",["#234566"]="Metal",
        ["#ed411a"]="Metal",["#c8dae2"]="Metal",["#586580"]="Metal",
        ["#24334c"]="Metal",["#342c31"]="Slate",["#f3ad20"]="Metal",
        ["#374358"]="Asphalt",["#e3b063"]="Wood",["#e8b554"]="Brick",
        ["#19334b"]="Fabric",["#6a392b"]="Wood",["#ffe7b4"]="Metal",
        ["#7546ca"]="Fabric",["#524778"]="Brick",["#0d939a"]="Brick",
        ["#253454"]="Slate",["#3481ad"]="Ice",["#155274"]="Ice",
    }
    if surface[row[3]] then p.Material=Enum.Material[surface[row[3]]] end
    if row[3]=="#fff7bd" or row[3]=="#fff0ac" or row[3]=="#fff4ac" then
        p.Material = Enum.Material.Neon
        local lamp=Instance.new("PointLight",p)
        lamp.Color=Color3.fromRGB(255,194,116)
        lamp.Range=9
        lamp.Brightness=.77
        lamp.Shadows=true
    end
    local draw
    if row[7] or row[6] ~= "" then draw = artwork(p,row) end
    return {part=p,draw=draw,offset=offset}
end
-- Build each unique part once. Predecode every take before starting the clock.
local shots, pool = {}, {}
for i = 1,#timing.starts do
    local shot = read(i)
    for _,row in ipairs(shot.parts) do
        if not pool[row[1]] then pool[row[1]] = build(row) end
    end
    shots[i] = shot
    if i%4 == 0 then RunService.Heartbeat:Wait() end
end
local char = player.Character or player.CharacterAdded:Wait()
local anchor = char:WaitForChild("HumanoidRootPart")
anchor.Anchored = true
anchor.CFrame = CFrame.new(0,-100,0)
local stage = Instance.new("Model")
stage.Name = "StreetSet"
stage.Parent = workspace
local opening = workspace:FindFirstChild("OpeningSet")
if opening then opening:Destroy() end
Lighting.GlobalShadows = true
Lighting.Brightness = 2.27
Lighting.ExposureCompensation = -.24
Lighting.ShadowSoftness = .22
Lighting.GeographicLatitude = 24
Lighting.EnvironmentDiffuseScale = .45
Lighting.EnvironmentSpecularScale = .55
local grade = Instance.new("ColorCorrectionEffect",camera)
grade.Contrast = .035
grade.Saturation = .04
local sky = Instance.new("Atmosphere",Lighting)
sky.Density=.235
sky.Color=Color3.fromRGB(187,212,255)
sky.Haze=.9
local bloom = Instance.new("BloomEffect",camera)
bloom.Intensity = .15
bloom.Threshold = 1.4
bloom.Size = 14
local blur = Instance.new("BlurEffect",camera)
blur.Size = 0
local function change(i)
    local shot = shots[i]
    local night = shot.light=="night"
    Lighting.ClockTime = night and 19.6 or (shot.light=="memory" and 16 or 14.2)
    Lighting.Ambient = night and Color3.fromRGB(92,100,143) or Color3.fromRGB(112,117,143)
    Lighting.OutdoorAmbient = night and Color3.fromRGB(110,135,189) or Color3.fromRGB(168,184,210)
    Lighting.ExposureCompensation = night and .08 or -.28
    local active = {}
    for _,row in ipairs(shot.parts) do
        local p = pool[row[1]].part
        local size = Vector3.new(table.unpack(row[4]))
        p.Size = row[2]=="Wedge" and Vector3.new(size.X,size.Z,size.Y) or size
        p.CFrame = cf(row[5])*pool[row[1]].offset
        p.Parent = stage
        active[row[1]] = true
    end
    for id,slot in pairs(pool) do
        if not active[id] then slot.part.Parent = nil end
    end
end
-- The slate stays outside the exposed image. J auditions shots, K rolls film,
-- L replays normally. Capture sideways to use the wide dimension of the GPU viewport.
local UIS = game:GetService("UserInputService")
local starter = game:GetService("StarterGui")
pcall(function() starter:SetCoreGuiEnabled(Enum.CoreGuiType.All,false) end)
pcall(function() game:GetService("TextChatService").ChatWindowConfiguration.Enabled = false end)
gui.ScreenInsets = Enum.ScreenInsets.None
gui.DisplayOrder = 90
local function tile(x,y,w,h,color)
    local f = Instance.new("Frame")
    f.Position = UDim2.fromOffset(x,y)
    f.Size = UDim2.fromOffset(w,h)
    f.BorderSizePixel = 0
    f.BackgroundColor3 = color
    f.Parent = gui
    return f
end
local slate = tile(0,0,20,324,Color3.new(0,0,0))
slate.Visible = false
local markers = {}
for i=0,17 do
    local b = tile(2,i*18,16,16,Color3.new(1,1,1))
    b.Parent = slate
    markers[i] = b
end
markers[0].BackgroundColor3 = Color3.fromRGB(255,0,186)
markers[17].BackgroundColor3 = Color3.fromRGB(0,255,199)
local edge = tile(0,0,14,16,Color3.fromRGB(0,255,199))
edge.Visible = false
local function mark(n)
    for i=1,16 do
        local v = bit32.extract(n,i-1)
        markers[i].BackgroundColor3 = Color3.new(v,v,v)
    end
end
local index,frame,word = 1,0,0
local mode,zero = "view",os.clock()
local function play(m)
    index,frame,word = 1,0,0
    mode = m
    zero = os.clock()
    change(1)
    sub.Text = ""
    slate.Visible = mode~="view"
    edge.Visible = slate.Visible
    sub.Visible = mode=="view"
    camera.CameraType = Enum.CameraType.Scriptable
    camera.FieldOfViewMode = Enum.FieldOfViewMode.Vertical
end
UIS.InputBegan:Connect(function(input,used)
    if used then return end
    if input.KeyCode == Enum.KeyCode.J then play("proof") end
    if input.KeyCode == Enum.KeyCode.K then play("film") end
    if input.KeyCode == Enum.KeyCode.L then play("view") end
end)
play("view")
RunService.RenderStepped:Connect(function()
    local elapsed = os.clock()-zero
    local t = elapsed
    local count = math.floor(timing.seconds*30+.5)
    if mode=="proof" then
        local k = math.floor(elapsed/.32)+1
        mark(k>#shots and 65535 or k)
        k = math.min(k,#shots)
        t = (timing.starts[k]+(timing.starts[k+1] or timing.seconds))*.5
    elseif mode=="film" then
        local k = math.floor(elapsed*30)
        mark(k>=count and 65535 or k+1)
        t = math.min(count-1,k)/30
    end
    t = math.min(t,timing.seconds-.001)
    while index<#shots and t>=timing.starts[index+1] do
        index = index+1
        frame = 0
        change(index)
    end
    local shot = shots[index]
    local keys = shot.frames
    local dt = math.max(0,t-timing.starts[index])
    while frame<#keys and keys[frame+1][1]<=dt do
        frame = frame+1
        local key = keys[frame]
        for _,delta in ipairs(key[4]) do
            local slot = pool[shot.parts[delta[1]][1]]
            slot.part.CFrame = cf(delta[2])*slot.offset
        end
        for _,face in ipairs(key[5]) do
            pool[shot.parts[face[1]][1]].draw(face[2],face[3],face[4])
        end
    end
    local a,b = keys[frame],keys[math.min(frame+1,#keys)]
    local u = math.clamp((dt-a[1])/math.max(.0001,b[1]-a[1]),0,1)
    local view,nextView = cf(a[2]),cf(b[2])
    local pivot = view:Lerp(nextView,u)
    local fov = a[3]+u*(b[3]-a[3])
    local res = camera.ViewportSize
    if mode~="view" then
        local w = 32*math.floor(math.min((res.X-72)/32,(res.Y-32)/18))
        local x,y = math.floor((res.X-w)/2),math.floor((res.Y-w*9/16)/2)
        slate.Position = UDim2.fromOffset(x-28,y)
        edge.Position = UDim2.fromOffset(x+w+8,y)
        pivot *= CFrame.Angles(0,0,math.pi/2)
        fov = math.deg(2*math.atan(math.tan(math.rad(fov/2))*res.Y/w))
    end
    camera.CFrame = pivot
    camera.Focus = pivot*CFrame.new(0,0,-10)
    camera.FieldOfView = fov
    blur.Size = mode=="proof" and 0 or math.clamp((view.LookVector-nextView.LookVector).Magnitude*130+math.abs(b[3]-a[3])*1.5-2.5,0,6)
    while word<#timing.subs and timing.subs[word+1][1]<=t do
        word = word+1
        local line = timing.subs[word]
        sub.Text = line[2]
        sub.TextColor3 = line[3] and Color3.fromRGB(255,55,42) or Color3.new(1,1,1)
    end
end)
