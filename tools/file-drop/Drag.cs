using System.Diagnostics;
using System.Runtime.InteropServices;

static class Win
{
    [StructLayout(LayoutKind.Explicit, Size = 40)] public struct Input
    {
        [FieldOffset(0)] public uint type;
        [FieldOffset(8)] public int x;
        [FieldOffset(12)] public int y;
        [FieldOffset(20)] public uint flags;
    }
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    [DllImport("user32.dll")] public static extern int GetSystemMetrics(int index);
    [DllImport("user32.dll", SetLastError = true)] public static extern uint SendInput(uint count, ref Input input, int size);
}

class Drag
{
    static void Mouse(int x, int y, uint flags)
    {
        var input = new Win.Input { type = 0, x = x * 65535 / (Win.GetSystemMetrics(0)-1), y = y * 65535 / (Win.GetSystemMetrics(1)-1), flags = flags | 0x8000 };
        if (Win.SendInput(1, ref input, Marshal.SizeOf<Win.Input>()) != 1)
            throw new System.ComponentModel.Win32Exception(Marshal.GetLastWin32Error());
    }
    static async Task<int> Main(string[] args)
    {
        if (args.Length != 4 || args.Any(a => !int.TryParse(a, out _)))
        { Console.Error.WriteLine("Usage: file-drop <startX> <startY> <endX> <endY>"); return 2; }
        var p = args.Select(int.Parse).ToArray();
        Win.GetWindowThreadProcessId(Win.GetForegroundWindow(), out var pid);
        if (!Process.GetProcessById((int)pid).ProcessName.Equals("explorer", StringComparison.OrdinalIgnoreCase))
        { Console.Error.WriteLine("Explorer is not foreground"); return 3; }
        var held = false;
        try
        {
            Mouse(p[0], p[1], 1); await Task.Delay(100);
            Mouse(p[0], p[1], 2); held = true;
            for (var i = 1; i <= 50; i++)
            {
                Mouse(p[0] + (p[2]-p[0])*i/50, p[1] + (p[3]-p[1])*i/50, 1);
                await Task.Delay(20);
            }
            await Task.Delay(500);
            Mouse(p[2], p[3], 4); held = false;
            return 0;
        }
        catch (Exception error) { Console.Error.WriteLine(error.Message); return 4; }
        finally { if (held) try { Mouse(p[2], p[3], 4); } catch { } }
    }
}
