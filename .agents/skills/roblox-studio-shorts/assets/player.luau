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
    p.Shape = Enum.PartType[row[2]]
    p.Color = Color3.fromHex(row[3])
    p.Material = Enum.Material[row[8]]
    local draw
    if row[7] or row[6] ~= "" then draw = artwork(p,row) end
    return {part=p,draw=draw}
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
Lighting.Brightness = 2.85
Lighting.ShadowSoftness = .22
Lighting.GeographicLatitude = 24
Lighting.EnvironmentDiffuseScale = .45
Lighting.EnvironmentSpecularScale = .55
local grade = Instance.new("ColorCorrectionEffect",camera)
grade.Contrast = .09
grade.Saturation = .12
local blur = Instance.new("BlurEffect",camera)
blur.Size = 0
local function change(i)
    local shot = shots[i]
    local night = shot.light=="night"
    Lighting.ClockTime = night and 19.6 or (shot.light=="memory" and 16 or 14.2)
    Lighting.Ambient = night and Color3.fromRGB(92,100,143) or Color3.fromRGB(112,117,143)
    Lighting.OutdoorAmbient = night and Color3.fromRGB(110,135,189) or Color3.fromRGB(168,184,210)
    local active = {}
    for _,row in ipairs(shot.parts) do
        local p = pool[row[1]].part
        p.Size = Vector3.new(table.unpack(row[4]))
        p.CFrame = cf(row[5])
        p.Parent = stage
        active[row[1]] = true
    end
    for id,slot in pairs(pool) do
        if not active[id] then slot.part.Parent = nil end
    end
end
local index,frame,word = 1,0,0
change(1)
camera.CameraType = Enum.CameraType.Scriptable
camera.FieldOfViewMode = Enum.FieldOfViewMode.Vertical
local zero
local connection
connection = RunService.RenderStepped:Connect(function()
    zero = zero or os.clock()
    local t = os.clock()-zero
    if t>=timing.seconds then
        connection:Disconnect()
        sub.Text = ""
        blur.Size = 0
        return
    end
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
            pool[shot.parts[delta[1]][1]].part.CFrame = cf(delta[2])
        end
        for _,face in ipairs(key[5]) do
            pool[shot.parts[face[1]][1]].draw(face[2],face[3],face[4])
        end
    end
    local a,b = keys[frame],keys[math.min(frame+1,#keys)]
    local u = math.clamp((dt-a[1])/math.max(.0001,b[1]-a[1]),0,1)
    local view,nextView = cf(a[2]),cf(b[2])
    camera.CFrame = view:Lerp(nextView,u)
    camera.Focus = camera.CFrame*CFrame.new(0,0,-10)
    camera.FieldOfView = a[3]+u*(b[3]-a[3])
    -- Preview only. Studio's blur is isotropic, not a temporal shutter.
    blur.Size = math.clamp((view.LookVector-nextView.LookVector).Magnitude*215+math.abs(b[3]-a[3])*2-3,0,10)
    while word<#timing.subs and timing.subs[word+1][1]<=t do
        word = word+1
        local line = timing.subs[word]
        sub.Text = line[2]
        sub.TextColor3 = line[3] and Color3.fromRGB(255,55,42) or Color3.new(1,1,1)
    end
end)
