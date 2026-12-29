require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/products", require("./routes/productRoutes"));

app.get("/", (request, response) => {
  response.status(200).send("Hello World");
});

app.post("/greetings", (request, response) => {
  const { name, course, section } = request.body;

  response.status(200).json({
    name: name,
    course: course,
    section: section,
    message: `Hello ${name} from ${course} section ${section}!`,
  });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
  console.log("Server running on port:", PORT);
});
