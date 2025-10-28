import dotenv from "dotenv";
import path from "path";
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import stompit from "stompit";

dotenv.config({ path: path.resolve("../.env") });

const app = express();
app.use(cors());
app.use(bodyParser.json());

const connectOptions = {
  host: process.env.ACTIVEMQ_HOST,
  port: parseInt(process.env.ACTIVEMQ_PORT),
  connectHeaders: {
    host: "/",
    login: process.env.ACTIVEMQ_LOGIN,
    passcode: process.env.ACTIVEMQ_PASSCODE,
  },
};

app.post("/api/order", (req, res) => {
  const message = JSON.stringify(req.body);

  stompit.connect(connectOptions, (err, client) => {
    if (err) return res.status(500).send("Błąd połączenia z kolejką");

    const frame = client.send({ destination: "/queue/orders.queue" });
    frame.write(message);
    frame.end();
    client.disconnect();

    res.status(200).send({ status: "queued" });
  });
});

app.post("/api/status", (req, res) => {
  console.log("Webhook Supabase:", req.body);
  res.status(200).send("OK");
});

app.listen(3000, () =>
  console.log("Producer API działa na http://localhost:3000")
);
