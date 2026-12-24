# Your first Bazig app

Install the Bazig command-line tool, create a project called `hello`, and serve a page on your computer. You’ll use the same project in the [next lesson](/docs/first-route).

## Install Bazig

You need **Zig 0.17.1** and Git. The framework source is public at [github.com/bazig-framework/bazig](https://github.com/bazig-framework/bazig).

The installer checks out a pinned commit, builds the CLI and adds it to your user PATH. The first build downloads Zig dependencies.

### Linux

[Review the shell script](/install.sh) before running it in Bash or Zsh.

```sh
curl -fsSL https://www.bazig.tech/install.sh | sh
```

Open a new terminal or run the export command printed by the installer. Keep the framework in `~/.bazig/@VERSION@`.

### Windows PowerShell

[Review the PowerShell script](/install.ps1) before running it.

```powershell
irm https://www.bazig.tech/install.ps1 | iex
```

The command works in this session and saves your user PATH. Create projects on the same drive as `%LOCALAPPDATA%\Bazig\@VERSION@`.

### Check the installation

```sh
bazig --version
```

Expect `Bazig @VERSION@`. Projects reference this installation by relative path. Keep it in place while those projects use it.

## Create and run the app

Use the minimal starter for a single page and a test. The new project references the framework by relative path in `build.zig.zon`.

```sh
bazig new hello --minimal
cd hello
bazig test
bazig serve
```

Open the URL printed in your terminal, usually `http://127.0.0.1:8000`. You should see **Welcome to Bazig!**

If the port is busy, change `APP_PORT` in `hello/.env` to `8001` and use the new URL.

## Find the response

Open `src/routes.zig` in your editor. The `home` function sends the text you just saw. Change the greeting, save, and refresh after Bazig rebuilds. Then restore the original greeting so the existing test still passes.

Press Enter in the terminal to stop the server. You’re ready to [add a JSON route](/docs/first-route).
