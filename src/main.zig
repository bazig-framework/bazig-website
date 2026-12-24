const std = @import("std");
const bazig = @import("bazig");

pub fn main(init: std.process.Init) !void {
    var config = try bazig.Config.load(init);
    config.reuse_address = @import("builtin").os.tag == .linux;
    var app = try bazig.Application.init(init.gpa, config);
    defer app.deinit();
    try register(&app);
    app.finalize();

    var buffer: [512]u8 = undefined;
    var output: std.Io.File.Writer = .init(.stdout(), init.io, &buffer);
    const args = try init.minimal.args.toSlice(init.arena.allocator());
    if (args.len == 2 and std.mem.eql(u8, args[1], "routes")) {
        try app.writeRoutes(&output.interface);
        return output.interface.flush();
    }
    const server = try bazig.Server.start(&app, init.io);
    defer server.deinit();
    try output.interface.print("http://{f}\n", .{server.address()});
    try output.interface.flush();
    try bazig.shutdown.wait(init.io, .{ .stdin = config.development or init.environ_map.get("BAZIG_DEV_RELOAD") != null });
}

fn indexOfIgnoreCase(haystack: []const u8, needle: []const u8) ?usize {
    if (needle.len > haystack.len) return null;
    for (0..haystack.len - needle.len + 1) |i| {
        if (std.ascii.eqlIgnoreCase(haystack[i .. i + needle.len], needle)) return i;
    }
    return null;
}

fn prefersMarkdown(ctx: *const bazig.Context) bool {
    const accept = ctx.header("accept") orelse return false;
    const md = indexOfIgnoreCase(accept, "text/markdown") orelse return false;
    const html = indexOfIgnoreCase(accept, "text/html") orelse return true;
    return md < html;
}

fn register(app: *bazig.Application) !void {
    try app.get("/hello/:name", hello);
    try app.websocket("/echo", "echo", .{ .max_sockets = 100, .max_message = 1024 }, echo);
    inline for (@import("generated/files.zig").files) |file| {
        try app.get(file[0], struct {
            fn serve(ctx: *bazig.Context) !void {
                if (comptime @TypeOf(file[3]) != @TypeOf(null)) {
                    if (prefersMarkdown(ctx)) {
                        return ctx.sendCompressed(.ok, file[3], "text/markdown; charset=utf-8");
                    }
                }
                try ctx.sendCompressed(.ok, file[1], file[2]);
            }
        }.serve);
    }
    // shortcut: covers three segments because Bazig has no not-found hook, replace once it does.
    inline for (.{ "/:a", "/:a/:b", "/:a/:b/:c" }) |pattern| try app.get(pattern, missing);
}

fn missing(ctx: *bazig.Context) !void {
    try ctx.sendCompressed(.not_found, @embedFile("generated/missing.html"), "text/html; charset=utf-8");
}

fn hello(ctx: *bazig.Context) !void {
    try ctx.json(.{ .hello = ctx.param("name").? });
}

fn echo(ctx: *bazig.Context) !void {
    _ = try ctx.websocket({}, .{ .message = reply });
}

fn reply(_: void, socket: bazig.websocket.Socket, message: bazig.websocket.Message) !void {
    try socket.send(message.kind, message.data);
}

test "GET /hello/Ada returns the documented greeting" {
    var app = try bazig.Application.init(std.testing.allocator, .{});
    defer app.deinit();
    try register(&app);
    app.finalize();
    const client = bazig.testing.Client.init(&app, std.testing.allocator, std.testing.io);
    var response = try client.get("/hello/Ada");
    defer response.deinit();
    try response.expectStatus(.ok);
    try response.expectBody("{\"hello\":\"Ada\"}");
}

test "the site serves the embedded homepage without exposing files from the project" {
    var app = try bazig.Application.init(std.testing.allocator, .{});
    defer app.deinit();
    try register(&app);
    app.finalize();
    const client = bazig.testing.Client.init(&app, std.testing.allocator, std.testing.io);
    var home = try client.get("/");
    defer home.deinit();
    try home.expectStatus(.ok);
    try std.testing.expectEqualStrings("text/html; charset=utf-8", home.header("content-type") orelse "");
    try std.testing.expect(std.mem.indexOf(u8, home.body, "Bazig") != null);
    var unknown = try client.get("/build.zig");
    defer unknown.deinit();
    try unknown.expectStatus(.not_found);
    try std.testing.expect(std.mem.indexOf(u8, unknown.body, "Page not found") != null);
    var nested = try client.get("/docs/unknown");
    defer nested.deinit();
    try nested.expectStatus(.not_found);
}

test "Accept: text/markdown negotiates Markdown for docs and home" {
    var app = try bazig.Application.init(std.testing.allocator, .{});
    defer app.deinit();
    try register(&app);
    app.finalize();
    const client = bazig.testing.Client.init(&app, std.testing.allocator, std.testing.io);
    var doc_md = try client.request(.GET, "/docs/quickstart", "", &.{.{ .name = "accept", .value = "text/markdown" }});
    defer doc_md.deinit();
    try doc_md.expectStatus(.ok);
    try std.testing.expectEqualStrings("text/markdown; charset=utf-8", doc_md.header("content-type") orelse "");
    try std.testing.expect(std.mem.startsWith(u8, doc_md.body, "# Your first Bazig app"));

    var home_md = try client.request(.GET, "/", "", &.{.{ .name = "accept", .value = "text/markdown, text/html;q=0.8" }});
    defer home_md.deinit();
    try home_md.expectStatus(.ok);
    try std.testing.expectEqualStrings("text/markdown; charset=utf-8", home_md.header("content-type") orelse "");
    try std.testing.expect(std.mem.startsWith(u8, home_md.body, "# Bazig"));

    var browser_html = try client.request(.GET, "/docs/quickstart", "", &.{.{ .name = "accept", .value = "text/html, text/markdown;q=0.5" }});
    defer browser_html.deinit();
    try browser_html.expectStatus(.ok);
    try std.testing.expectEqualStrings("text/html; charset=utf-8", browser_html.header("content-type") orelse "");
}
