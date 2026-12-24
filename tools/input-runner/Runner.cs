using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text.Json;
using Nefarius.ViGEm.Client;
using Nefarius.ViGEm.Client.Targets.Xbox360;

record Step(int atMs, string action, string? key = null, int dx = 0, int dy = 0);

static class Win
{
    [StructLayout(LayoutKind.Explicit, Size = 40)] public struct Input
    {
        [FieldOffset(0)] public uint type;
        [FieldOffset(8)] public int dx;
        [FieldOffset(12)] public int dy;
        [FieldOffset(16)] public int wheel;
        [FieldOffset(20)] public uint mouseFlags;
        [FieldOffset(10)] public ushort scan;
        [FieldOffset(12)] public uint keyFlags;
    }
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool GetCursorPos(out System.Drawing.Point pos);
    [DllImport("user32.dll")] public static extern bool ScreenToClient(IntPtr hwnd, ref System.Drawing.Point pos);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int key);
    [DllImport("user32.dll")] public static extern int GetSystemMetrics(int index);
    [DllImport("user32.dll", SetLastError = true)] public static extern uint SendInput(uint count, ref Input input, int size);
}

class Runner
{
    static readonly Dictionary<string, ushort> Scans = new(StringComparer.OrdinalIgnoreCase)
    { ["N"] = 0x31, ["W"] = 0x11, ["A"] = 0x1e, ["S"] = 0x1f, ["D"] = 0x20, ["E"] = 0x12,
      ["F"] = 0x21, ["R"] = 0x13, ["Space"] = 0x39, ["Shift"] = 0x2a,
      ["Escape"] = 0x01, ["Enter"] = 0x1c, ["Tab"] = 0x0f, ["Up"] = 0x48, ["Down"] = 0x50,
      ["LeftArrow"]=0x4b,["RightArrow"]=0x4d,["M"]=0x32,["Q"]=0x10,["C"]=0x2e,["G"]=0x22,["Ctrl"]=0x1d,["Z"]=0x2c,["X"]=0x2d,["B"]=0x30,["V"]=0x2f };
    static readonly HashSet<string> Held = new(StringComparer.OrdinalIgnoreCase);
    static readonly HashSet<string> HeldButtons = new(StringComparer.OrdinalIgnoreCase);
    static bool Focused()
    {
        Win.GetWindowThreadProcessId(Win.GetForegroundWindow(), out var pid);
        try { return Process.GetProcessById((int)pid).ProcessName.Equals("watch_dogs", StringComparison.OrdinalIgnoreCase); }
        catch { return false; }
    }
    static void Send(Win.Input input)
    {
        if (Win.SendInput(1, ref input, Marshal.SizeOf<Win.Input>()) != 1)
            throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error(), "SendInput failed");
    }
    static void Key(string name, bool down)
    {
        var extended = Scans[name] is 0x48 or 0x50 or 0x4b or 0x4d;
        Send(new Win.Input { type = 1, scan = Scans[name], keyFlags = (down ? 0x8u : 0xau) | (extended ? 0x1u : 0u) });
        if (down) Held.Add(name); else Held.Remove(name);
    }
    static void Button(string name, bool down)
    {
        var flags = name.ToLowerInvariant() switch
        {
            "left" => down ? 0x2u : 0x4u,
            "right" => down ? 0x8u : 0x10u,
            "middle" => down ? 0x20u : 0x40u,
            _ => throw new ArgumentException($"Unknown mouse button: {name}")
        };
        Send(new Win.Input { type = 0, mouseFlags = flags });
        if (down) HeldButtons.Add(name); else HeldButtons.Remove(name);
    }
    static async Task<int> Main(string[] args)
    {
        if (args.Length != 1) { Console.Error.WriteLine("Usage: input-runner <steps.json>; F12 stops"); return 2; }
        var steps = JsonSerializer.Deserialize<Step[]>(File.ReadAllText(args[0]), new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;
        if (steps == null || steps.Any(s => s.atMs < 0) || steps.Zip(steps.Skip(1)).Any(p => p.First.atMs > p.Second.atMs))
            throw new InvalidDataException("Steps must be ordered by nonnegative atMs");
        if (!Focused()) { Console.Error.WriteLine("Watch Dogs is not foreground"); return 3; }
        using var client = steps.Any(s=>s.action.StartsWith("pad")) ? new ViGEmClient() : null;
        var pad = client?.CreateXbox360Controller();
        pad?.Connect();
        var clock = Stopwatch.StartNew();
        try
        {
            foreach (var step in steps)
            {
                while (clock.ElapsedMilliseconds < step.atMs)
                {
                    if (!Focused()) throw new OperationCanceledException("Game lost focus");
                    if ((Win.GetAsyncKeyState(0x7b) & 0x8000) != 0) throw new OperationCanceledException("F12 stop");
                    await Task.Delay(10);
                }
                if (!Focused()) throw new OperationCanceledException("Game lost focus");
                switch (step.action.ToLowerInvariant())
                {
                    case "pad":
                        pad!.SetAxisValue(Xbox360Axis.LeftThumbX,checked((short)step.dx));
                        pad.SetAxisValue(Xbox360Axis.LeftThumbY,checked((short)step.dy));
                        break;
                    case "padview":
                        pad!.SetAxisValue(Xbox360Axis.RightThumbX,checked((short)step.dx));
                        pad.SetAxisValue(Xbox360Axis.RightThumbY,checked((short)step.dy));
                        break;
                    case "paddrive":
                        pad!.SetSliderValue(Xbox360Slider.RightTrigger,checked((byte)step.dx));
                        pad.SetSliderValue(Xbox360Slider.LeftTrigger,checked((byte)step.dy));
                        break;
                    case "pada": pad!.SetButtonState(Xbox360Button.A,step.dx!=0); break;
                    case "padx": pad!.SetButtonState(Xbox360Button.X,step.dx!=0); break;
                    case "down": Key(step.key!, true); break;
                    case "up": Key(step.key!, false); break;
                    case "buttondown": Button(step.key!, true); break;
                    case "buttonup": Button(step.key!, false); break;
                    case "wheel": Send(new Win.Input { type = 0, wheel = step.dy, mouseFlags = 0x800 }); break;
                    case "move": Send(new Win.Input { type = 0, dx = step.dx, dy = step.dy, mouseFlags = 1 }); break;
                    case "absolute": Send(new Win.Input { type = 0, dx = step.dx * 65535 / (Win.GetSystemMetrics(0)-1), dy = step.dy * 65535 / (Win.GetSystemMetrics(1)-1), mouseFlags = 0x8001 }); break;
                    default: throw new InvalidDataException($"Unknown action {step.action}");
                }
            }
            if (Focused() && Win.GetCursorPos(out var pos) && Win.ScreenToClient(Win.GetForegroundWindow(),ref pos))
                Console.WriteLine($"Game cursor {pos.X},{pos.Y}, desktop {Win.GetSystemMetrics(0)}x{Win.GetSystemMetrics(1)}");
            return 0;
        }
        catch (Exception error) { Console.Error.WriteLine(error.Message); return 4; }
        finally
        {
            foreach (var key in Held.ToArray()) try { Key(key, false); } catch { }
            foreach (var button in HeldButtons.ToArray()) try { Button(button, false); } catch { }
            if (pad != null) { pad.ResetReport(); pad.SubmitReport(); pad.Disconnect(); }
        }
    }
}
