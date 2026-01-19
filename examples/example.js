import { verifySignature } from "../src/index.js";

const result = verifySignature(
  "{\"event\":\"verification.approved\",\"id\":\"evt_123\"}",
  "whsec_test_secret",
  "t=1700000000,v1=849576c5df7ea672b19d61d2d27cded50ebb36809fb4ace31f4f7edb3c861139",
  1700000100,
);
console.log(result);
