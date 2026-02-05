const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const User = require("./models/users");

const app = express();

app.use(bodyParser.json());

mongoose
  .connect(
    "mongodb+srv://dwardd_21:Mro3HZSQ7yfGyqAV@cluster0.6mvdxgh.mongodb.net/CrudDb?retryWrites=true&w=majority",
  )
  .then(() => console.log("Connected to MongoDb"))
  .catch((err) => console.log(err));

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

//insert
app.post("/new_users", async (req, res) => {
  const { name, email, age } = req.body;
  const user = new User({ name, email, age });
  try {
    await user.save();
    res.status(201).json({ success: true, message: "Data Inserted" });
  } catch (error) {
    console.log(error);
    res.json({ message: error });
  }
});

//get
app.get("/new_users", async (req, res) => {
  try {
    const user = await User.find();
    res.status(200).json({ data: user });
  } catch (error) {
    res.json({ message: error });
  }
});

//update
app.put("/new_users/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, age } = req.body;

  try {
    const user = await User.findByIdAndUpdate(
      id,
      { name, email, age },
      { new: true },
    );
    if (!user) {
      return res.json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.json({ error });
  }
});

//delete
app.delete("/new_users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      res.json({ message: "User not found" });
    }
    res.json({ success: true, message: "User Deleted" });
  } catch (error) {
    res.json(error);
  }
});

// Find User by Email
app.get("/new_users/email/:email", async (req, res) => {
  const { email } = req.params;
  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.json({ message: "User not found" });
    }
    res.status(200).json({ data: user });
  } catch (error) {
    res.json({ message: error });
  }
});

// Find User by Age
app.get("/new_users/age/:age", async (req, res) => {
  const { age } = req.params;
  try {
    const users = await User.find({ age: age });
    if (!users.length) {
      return res.json({ message: "No users found with this age" });
    }
    res.status(200).json({ data: users });
  } catch (error) {
    res.json({ message: error });
  }
});

app.get("/new_users/age_below_27", async (req, res) => {
  try {
    const users = await User.find({ age: { $lt: 27 } }); // $lt means "less than"
    if (users.length === 0) {
      return res.status(404).json({ message: "No users found under age 27" });
    }
    res.status(200).json({ data: users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// READ: Get users by age
app.get("/new_users/age", async (req, res) => {
  const { age } = req.query; // Extract 'age' from query parameters

  // Log the received age value for debugging
  console.log(`Received age parameter: ${age}`);

  // Check if 'age' is provided and is a valid number
  if (!age || age.trim() === "" || isNaN(age)) {
    return res
      .status(400)
      .json({ message: "Invalid or missing age parameter" });
  }

  try {
    // Convert age to a number and find users with the exact age
    const users = await User.find({ age: Number(age) }); // Ensure 'age' is a number
    if (users.length === 0) {
      return res
        .status(404)
        .json({ message: `No users found with age ${age}` });
    }
    res.status(200).json(users);
  } catch (err) {
    console.error(err); // Log the error to help diagnose the issue
    res.status(500).json({ message: "Error fetching users", error: err });
  }
});
