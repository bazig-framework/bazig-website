# Add a JSON route

Turn a name in the URL into a JSON response. In the `hello` project from [your first Bazig app](/docs/quickstart), you’ll make `GET /hello/Ada` return `{"hello":"Ada"}`.

## Test the URL first

Open `src/routes.zig`. Keep the starter code and append this test at the end of the file.

```zig
test "greeting uses the name from the URL" {
    const t = std.testing;
    var app = try bazig.Application.init(t.allocator, .{});
    defer app.deinit();
    try register(&app);
    app.finalize();

    const client = bazig.testing.Client.init(&app, t.allocator, t.io);
    var response = try client.get("/hello/Ada");
    defer response.deinit();
    try response.expectStatus(.ok);
    try response.expectBody("{\"hello\":\"Ada\"}");
}
```

The test client sends a request through your app without opening a socket. The two `defer` statements release the response and then the app when the test ends.

From the `hello` directory, run the tests.

```sh
bazig test
```

Expect the new test to fail with `expected .ok, found .not_found`. The app only knows how to serve `/`.

## Register the route

In the same file, add this line **inside** the existing `register` function, just above `try app.named(...)`.

```zig
try app.get("/hello/:name", hello);
```

The `:name` segment captures one part of the path. Bazig calls `hello` when a GET request matches that pattern.

## Send the JSON

Add this function at the end of the file, outside `register`.

```zig
fn hello(ctx: *bazig.Context) !void {
    try ctx.json(.{ .hello = ctx.param("name").? });
}
```

`ctx.param("name")` reads the captured value. The `.?` unwraps it because the route requires that segment. `ctx.json` turns the Zig value into the response body.

## Check the result

```sh
bazig test
bazig serve
```

The tests should now pass. Open `/hello/Ada` at the server’s address, usually `http://127.0.0.1:8000/hello/Ada`.

```json
{"hello":"Ada"}
```

Replace `Ada` with your own name and refresh. Press Enter in the terminal when you’re done.

Next, [build and deploy a notes app](/docs/tutorial) with accounts and SQLite.
