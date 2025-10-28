import dotenv from "dotenv";
import path from "path";
import stompit from "stompit";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: path.resolve("../.env") });

const connectOptions = {
  host: process.env.ACTIVEMQ_HOST,
  port: parseInt(process.env.ACTIVEMQ_PORT),
  connectHeaders: {
    host: "/",
    login: process.env.ACTIVEMQ_LOGIN,
    passcode: process.env.ACTIVEMQ_PASSCODE,
  },
};
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

stompit.connect(connectOptions, (err, client) => {
  if (err) return console.error(err);

  client.subscribe(
    { destination: "/queue/orders.queue", ack: "client-individual" },
    (err, message) => {
      if (err) return console.error(err);

      message.readString("utf-8", async (err, body) => {
        const order = JSON.parse(body);
        console.log("Odebrano z kolejki:", order);

        const { data, error } = await supabase
          .from("orders")
          .insert(order)
          .select();
        if (error) console.error("Błąd zapisu do Supabase:", error);
        else console.log("Zapisano w Supabase:", data);

        client.ack(message);
      });
    }
  );
});
