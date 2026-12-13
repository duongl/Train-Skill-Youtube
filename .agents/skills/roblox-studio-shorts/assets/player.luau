-- Import under StarterPlayerScripts in an empty place. Play locally in portrait.
local RunService = game:GetService("RunService")
local Http = game:GetService("HttpService")
local player = game:GetService("Players").LocalPlayer
local camera = workspace.CurrentCamera
local mode, oldFov, original = camera.CameraType, camera.FieldOfView, camera.CFrame
local function read(name)
    return Http:JSONDecode(script:WaitForChild(tostring(name)).Value)
end
local timing = read("Timing")
local origin = CFrame.new(0,500,0)
local function cf(a)
    return origin * CFrame.new(table.unpack(a))
end
local model = Instance.new("Model")
model.Name = "HayHoLayout"
model.Parent = workspace
local gui = Instance.new("ScreenGui")
gui.Parent = player:WaitForChild("PlayerGui")
local function text(parent,content)
    local t = Instance.new("TextLabel")
    t.Size = UDim2.fromScale(1,1)
    t.BackgroundTransparency = 1
    t.Font = Enum.Font.GothamBlack
    t.TextColor3 = Color3.fromRGB(255,252,225)
    t.TextScaled = true
    t.Text = content
    t.Parent = parent
    return t
end
local sub = text(gui,"")
sub.TextStrokeTransparency = 0
sub.Position = UDim2.fromScale(.1,.68)
sub.Size = UDim2.fromScale(.74,.06)
local moving, parts = {}, {}
local shot, a, b, ca, cb
local function change(i)
    shot = i
    a = timing.starts[i]
    b = timing.starts[i+1] or timing.seconds
    local s = read(i)
    ca, cb = cf(s.cam), cf(s.finish)
    moving = {}
    local keep = {}
    for _, row in ipairs(s.parts) do
        local id = row[1]
        local p = parts[id]
        if not p then
            p = Instance.new("Part")
            p.Name = "Block"..id
            p.Anchored = true
            p.CanCollide = false
            p.Shape = Enum.PartType[row[2]]
            p.Color = Color3.fromHex(row[3])
            if row[6] ~= "" then
                local face = Instance.new("SurfaceGui")
                face.Face = Enum.NormalId.Back
                face.Parent = p
                local ink = text(face,row[6])
                ink.Name = "Words"
                if row[7] or row[3] == "#fff3cf" or row[3] == "#fff4c8" then
                    ink.TextColor3 = Color3.fromRGB(39,21,22)
                end
                if row[7] then p.Transparency = 1 end
            end
            p.Parent = model
        end
        if row[7] then p.SurfaceGui.Words.Text = row[6] end
        p.Size = Vector3.new(table.unpack(row[4]))
        p.CFrame = cf(row[5])
        if row[8] then table.insert(moving,{p,p.CFrame,cf(row[8])}) end
        keep[id] = p
    end
    for id,p in pairs(parts) do
        if not keep[id] then p:Destroy() end
    end
    parts = keep
end
change(1)
camera.CameraType = Enum.CameraType.Scriptable
camera.FieldOfView = 42
local elapsed, word = 0, 1
local connection
connection = RunService.RenderStepped:Connect(function(dt)
    elapsed = elapsed + dt
    if elapsed >= timing.seconds then
        connection:Disconnect()
        model:Destroy()
        gui:Destroy()
        camera.CFrame, camera.FieldOfView, camera.CameraType = original, oldFov, mode
        return
    end
    while elapsed >= b and shot < #timing.starts do change(shot+1) end
    while word < #timing.subs and timing.subs[word+1][1] <= elapsed do word = word + 1 end
    sub.Text = timing.subs[word][2]
    local u = math.clamp((elapsed-a)/(b-a),0,1)
    camera.CFrame = ca:Lerp(cb,u)
    for _,m in ipairs(moving) do m[1].CFrame = m[2]:Lerp(m[3],u) end
end)
