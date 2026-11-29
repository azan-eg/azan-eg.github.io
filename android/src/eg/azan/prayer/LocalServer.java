package eg.azan.prayer;

import android.content.Context;
import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;

/* loaded from: classes.dex */
public class LocalServer {
    private final Context ctx;
    private int port = -1;
    private volatile boolean running;
    private ServerSocket socket;
    private Thread thread;

    public LocalServer(Context context) {
        this.ctx = context.getApplicationContext();
    }

    public int start() {
        int[] iArr = {47821, 0};
        for (int i = 0; i < 2; i++) {
            try {
                this.socket = new ServerSocket(iArr[i], 16, InetAddress.getByName("127.0.0.1"));
                break;
            } catch (Exception e) {
                this.socket = null;
            }
        }
        try {
            ServerSocket serverSocket = this.socket;
            if (serverSocket == null) {
                throw new IOException("no port");
            }
            this.port = serverSocket.getLocalPort();
            this.running = true;
            Thread thread = new Thread(new Runnable() { // from class: eg.azan.prayer.LocalServer.1
                @Override // java.lang.Runnable
                public void run() {
                    LocalServer.this.loop();
                }
            });
            this.thread = thread;
            thread.setDaemon(true);
            this.thread.start();
            return this.port;
        } catch (Exception e2) {
            this.port = -1;
            return -1;
        }
    }

    public int port() {
        return this.port;
    }

    public void stop() {
        this.running = false;
        try {
            ServerSocket serverSocket = this.socket;
            if (serverSocket != null) {
                serverSocket.close();
            }
        } catch (Exception e) {
        }
        this.socket = null;
    }

    /* JADX INFO: Access modifiers changed from: private */
    public void loop() {
        while (this.running) {
            try {
                Socket accept = this.socket.accept();
                try {
                    handle(accept);
                    accept.close();
                } catch (Exception e) {
                    try {
                        accept.close();
                    } catch (Exception e2) {
                    }
                } catch (Throwable th) {
                    try {
                        accept.close();
                    } catch (Exception e3) {
                    }
                    throw th;
                }
            } catch (Exception e4) {
                return;
            }
        }
    }

    private void handle(Socket socket) throws IOException {
        String readLine;
        String str;
        BufferedReader bufferedReader = new BufferedReader(new InputStreamReader(socket.getInputStream(), "UTF-8"));
        String readLine2 = bufferedReader.readLine();
        if (readLine2 == null) {
            return;
        }
        String[] split = readLine2.split(" ");
        String str2 = split.length >= 2 ? split[1] : "/";
        do {
            readLine = bufferedReader.readLine();
            if (readLine == null) {
                break;
            }
        } while (readLine.length() > 0);
        int indexOf = str2.indexOf(63);
        if (indexOf >= 0) {
            str2 = str2.substring(0, indexOf);
        }
        int indexOf2 = str2.indexOf(35);
        if (indexOf2 >= 0) {
            str2 = str2.substring(0, indexOf2);
        }
        if (str2.isEmpty() || str2.equals("/")) {
            str2 = "/index.html";
        }
        if (str2.contains("..")) {
            write(socket, 403, "text/plain; charset=utf-8", "no".getBytes("UTF-8"));
            return;
        }
        if (str2.equals("/audio/adhan.mp3")) {
            str = "adhan.mp3";
        } else {
            str = "www" + str2;
        }
        try {
            InputStream open = this.ctx.getAssets().open(str);
            byte[] readAll = readAll(open);
            open.close();
            write(socket, 200, mime(str2), readAll);
        } catch (Exception e) {
            write(socket, 404, "text/plain; charset=utf-8", "not found".getBytes("UTF-8"));
        }
    }

    private static byte[] readAll(InputStream inputStream) throws IOException {
        ByteArrayOutputStream byteArrayOutputStream = new ByteArrayOutputStream(8192);
        byte[] bArr = new byte[8192];
        while (true) {
            int read = inputStream.read(bArr);
            if (read <= 0) {
                return byteArrayOutputStream.toByteArray();
            }
            byteArrayOutputStream.write(bArr, 0, read);
        }
    }

    private static String mime(String str) {
        String lowerCase = str.toLowerCase();
        if (lowerCase.endsWith(".html")) {
            return "text/html; charset=utf-8";
        }
        if (lowerCase.endsWith(".css")) {
            return "text/css; charset=utf-8";
        }
        if (lowerCase.endsWith(".js")) {
            return "application/javascript; charset=utf-8";
        }
        if (lowerCase.endsWith(".json") || lowerCase.endsWith(".webmanifest")) {
            return "application/manifest+json; charset=utf-8";
        }
        if (lowerCase.endsWith(".png")) {
            return "image/png";
        }
        if (lowerCase.endsWith(".jpg") || lowerCase.endsWith(".jpeg")) {
            return "image/jpeg";
        }
        return lowerCase.endsWith(".svg") ? "image/svg+xml" : lowerCase.endsWith(".ico") ? "image/x-icon" : lowerCase.endsWith(".mp3") ? "audio/mpeg" : lowerCase.endsWith(".woff2") ? "font/woff2" : lowerCase.endsWith(".txt") ? "text/plain; charset=utf-8" : "application/octet-stream";
    }

    private static void write(Socket socket, int i, String str, byte[] bArr) throws IOException {
        OutputStream outputStream = socket.getOutputStream();
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(i).append(i == 200 ? " OK" : " ERR").append("\r\n");
        sb.append("Content-Type: ").append(str).append("\r\n");
        sb.append("Content-Length: ").append(bArr.length).append("\r\n");
        sb.append("Cache-Control: no-cache\r\n");
        sb.append("Accept-Ranges: none\r\n");
        sb.append("Connection: close\r\n\r\n");
        outputStream.write(sb.toString().getBytes("UTF-8"));
        outputStream.write(bArr);
        outputStream.flush();
    }
}
