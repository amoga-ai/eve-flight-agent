import { eveChannel } from "eve/channels/eve";
import { httpBasic, localDev } from "eve/channels/auth";

export default eveChannel({
  auth: [
    localDev(),
    httpBasic({
      username: process.env.AGENT_USER ?? "",
      password: process.env.AGENT_PASSWORD ?? "",
    }),
  ],
});