require("dotenv").config();
const app = require("./api/index");
const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Collectly waitlist API listening on http://localhost:${port}`);
});