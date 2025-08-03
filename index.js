const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config();
const { imageStorage } = require('./cloudinaryConfig');
const multer = require('multer');
const imageUpload = multer({ storage: imageStorage });
const path = require('path');
const { storage } = require('./cloudinaryConfig');
const upload = multer({ storage: storage });
const jwt = require('jsonwebtoken');
const nodemailer = require("nodemailer");
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = process.env.PORT || 5000;

app.use(cors({
  origin: ["https://imaginedreamworld.com", "http://localhost:5173"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.z1fic.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // await client.connect();
    
    const database = client.db("ImagineDreamWorld");
    const usersCollection = database.collection("users");
    const galleryCollection = database.collection("gallery");
    const announcementsCollection = database.collection("announcements");
    const blogsCollection = database.collection("blogs");
    const teamCollection = database.collection("team");
    const testimonialsCollection = database.collection("testimonials");
    const heroesCollection = database.collection("heroes");
    const aboutCollection = database.collection("about");
    const privateLabelCollection = database.collection("private-labels");
    const retailCollection = database.collection("retails");
    const wfsCollection = database.collection("wfs");
    const webDevelopmentCollection = database.collection("web-development");
    const shopifyCollection = database.collection("shopify");
    const creativeDesignCollection = database.collection("creative-designs");
    const digitalMarketingCollection = database.collection("digital-marketing");
    const productPhotographyCollection = database.collection("product-photography");
    const fCommerceCollection = database.collection("f-commerce-service");
    const clientsCollection = database.collection("clients");


    app.post('/api/submit-application', upload.single('cvFile'), async (req, res) => {
      try {
        const {
          firstName,
          lastName,
          email,
          whatsapp,
          topic,
          preferredDate
        } = req.body;
    
        const cvUrl = req.file.path;
    
        // Send Email
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });
    
        const mailOptions = {
          from: `"Application Form" <${process.env.EMAIL_USER}>`,
          to: process.env.EMAIL_USER,
          subject: `New Application from ${firstName} ${lastName}`,
          html: `
            <h2>New Application Submitted</h2>
            <p><strong>Name:</strong> ${firstName} ${lastName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>WhatsApp:</strong> ${whatsapp}</p>
            <p><strong>Topic:</strong> ${topic}</p>
            <p><strong>Preferred Date:</strong> ${preferredDate}</p>
            <p><strong>CV:</strong> <a href="${cvUrl}" target="_blank">Download CV</a></p>
          `
        };
    
        await transporter.sendMail(mailOptions);
    
        res.status(200).json({ message: 'Application submitted successfully' });
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to submit application' });
      }
    });      
// jwt
app.post("/jwt", async (req, res) => {
  const { email } = req.body;
  const user = await usersCollection.findOne({ email });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  try {
    const token = jwt.sign(
      { email: user.email, role: user.role || "user" }, // Default to "user"
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "24h" }
    );
    res.json({ token });
  } catch (error) {
    console.error("Error generating JWT:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});
const verifyJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
      console.log("No token provided");
      return res.status(401).json({ message: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
      if (err) {
          console.error("JWT Verification Error:", err);
          return res.status(403).json({ message: "Forbidden: Invalid token" });
      }

      console.log("Decoded JWT User:", decoded); // Debugging line
      req.user = decoded;
      next();
  });
};
// users
    app.post("/users", async (req, res) => {
      try {
          const { uid, name, email, photo } = req.body;
  
          if (!email || !uid) {
              return res.status(400).json({ message: "User data is incomplete" });
          }
  
          // Check if user already exists
          const existingUser = await usersCollection.findOne({ email });
          if (existingUser) {
              return res.status(200).json({ message: "User already exists!" });
          }
  
          // Save new user
          const newUser = {
              uid,
              name,
              email,
              photo,
          };
  
          const result = await usersCollection.insertOne(newUser);
  
          if (result.insertedId) {
              res.status(201).json({ message: "User saved successfully" });
          } else {
              res.status(500).json({ message: "Failed to save user" });
          }
      } catch (error) {
          console.error("Error saving user:", error);
          res.status(500).json({ message: "Server error" });
      }
  });
  // Get all users
  app.get("/users", async (req, res) => {
   try {
        const allUsers = await usersCollection.find({}).toArray();
        res.status(200).json(allUsers);  // Return all items, including category
    } catch (error) {
        console.error("Error fetching gallery:", error);
        res.status(500).json({ message: "Server error" });
    }
  });
  app.get("/users/admin/:email", verifyJWT, async (req, res) => {
    const { email } = req.params;

    try {
        const user = await usersCollection.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: "User not found", isAdmin: false });
        }

        res.status(200).json({ isAdmin: user.role === "admin" });
    } catch (error) {
        console.error("Error checking admin status:", error);
        res.status(500).json({ message: "Internal server error", isAdmin: false });
    }
}); 
// Delete a user
app.delete("/users/:id", async (req, res) => {
  try {
      const { id } = req.params;
      const result = await usersCollection.deleteOne({ _id: new ObjectId(id) });
      
      if (result.deletedCount > 0) {
          res.status(200).json({ message: "User deleted successfully" });
      } else {
          res.status(404).json({ message: "User not found" });
      }
  } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Server error" });
  }
});
// Make user an admin
app.patch("/users/admin/:id", async (req, res) => {
  try {
      const { id } = req.params;
      const result = await usersCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { role: "admin" } }
      );
      
      if (result.modifiedCount > 0) {
          res.status(200).json({ message: "User promoted to admin" });
      } else {
          res.status(404).json({ message: "User not found or already an admin" });
      }
  } catch (error) {
      console.error("Error making user admin:", error);
      res.status(500).json({ message: "Server error" });
  }
});
  // Gallery
  app.post("/gallery", async (req, res) => {
    try {
        const { title, imageURL, category } = req.body;  // Destructure category

        if (!title || !imageURL || !category) {  // Ensure category is provided
            return res.status(400).json({ message: "Title, image URL, and category are required" });
        }

        const newGalleryItem = { title, image: imageURL, category };  // Include category in the gallery item

        const result = await galleryCollection.insertOne(newGalleryItem);

        if (result.insertedId) {
            res.status(201).json({ message: "Image added successfully" });
        } else {
            res.status(500).json({ message: "Failed to add image" });
        }
    } catch (error) {
        console.error("Error adding image:", error);
        res.status(500).json({ message: "Server error" });
    }
});
app.get("/gallery", async (req, res) => {
    try {
        const galleryItems = await galleryCollection.find({}).toArray();
        res.status(200).json(galleryItems);  // Return all items, including category
    } catch (error) {
        console.error("Error fetching gallery:", error);
        res.status(500).json({ message: "Server error" });
    }
});
app.put("/gallery/:id", async (req, res) => {
  try {
    const { title, category } = req.body;
    const { id } = req.params;

    if (!title || !category) {
      return res.status(400).json({ message: "Title and category are required" });
    }

    const updatedItem = await galleryCollection.updateOne(
      { _id: new ObjectId(id) }, // Corrected: use ObjectId from MongoDB directly
      { $set: { title, category } }
    );

    if (updatedItem.modifiedCount === 0) {
      return res.status(404).json({ message: "Gallery item not found" });
    }

    res.status(200).json({ message: "Gallery item updated successfully" });
  } catch (error) {
    console.error("Error updating gallery item:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/gallery/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Ensure that the id is properly converted into an ObjectId
    const deletedItem = await galleryCollection.deleteOne({ _id: new ObjectId(id) });

    if (deletedItem.deletedCount === 0) {
      return res.status(404).json({ message: "Gallery item not found" });
    }

    res.status(200).json({ message: "Gallery item deleted successfully" });
  } catch (error) {
    console.error("Error deleting gallery item:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// Add a new announcement
app.post("/announcements", async (req, res) => {
  try {
      const { imageUrl, title, details, category, description } = req.body;

      if (!imageUrl || !title || !details || !category || !description) {
          return res.status(400).json({ message: "All fields are required" });
      }

      const newAnnouncement = { imageUrl, title, details, category, description, date: new Date() };
      const result = await announcementsCollection.insertOne(newAnnouncement);

      if (result.insertedId) {
          res.status(201).json({ message: "Announcement added successfully" });
      } else {
          res.status(500).json({ message: "Failed to add announcement" });
      }
  } catch (error) {
      console.error("Error adding announcement:", error);
      res.status(500).json({ message: "Server error" });
  }
});
app.get("/announcements", async (req, res) => {
  try {
      const announcements = await announcementsCollection.find({}).toArray();
      res.status(200).json(announcements);
  } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ message: "Server error" });
  }
});
app.get("/announcements/category/:category", async (req, res) => {
  try {
      const category = req.params.category;
      const announcements = await announcementsCollection.find({ category }).toArray();
      
      if (announcements.length === 0) {
          return res.status(404).json({ message: "No announcements found for this category" });
      }

      res.status(200).json(announcements);
  } catch (error) {
      console.error("Error fetching announcements by category:", error);
      res.status(500).json({ message: "Server error" });
  }
});
app.put("/announcements/:id", async (req, res) => {
  try {
      const { id } = req.params;
      const updatedData = req.body;
      const result = await announcementsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedData }
      );

      if (result.modifiedCount > 0) {
          res.status(200).json({ message: "Announcement updated successfully" });
      } else {
          res.status(404).json({ message: "Announcement not found or no changes made" });
      }
  } catch (error) {
      console.error("Error updating announcement:", error);
      res.status(500).json({ message: "Server error" });
  }
});
app.delete("/announcements/:id", async (req, res) => {
  try {
      const { id } = req.params;
      const result = await announcementsCollection.deleteOne({ _id: new ObjectId(id) });

      if (result.deletedCount > 0) {
          res.status(200).json({ message: "Announcement deleted successfully" });
      } else {
          res.status(404).json({ message: "Announcement not found" });
      }
  } catch (error) {
      console.error("Error deleting announcement:", error);
      res.status(500).json({ message: "Server error" });
  }
});
// Blog
app.post("/blogs", async (req, res) => {
  try {
    const { image, title, description, details, category } = req.body;

    if (!image || !title || !description || !details || !category) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newBlog = {
      image,
      title,
      description,
      details,
      category,
      createdAt: new Date(),
    };

    const result = await blogsCollection.insertOne(newBlog);

    if (result.insertedId) {
      res.status(201).json({ message: "Blog added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add blog" });
    }
  } catch (error) {
    console.error("Error adding blog:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/blogs", async (req, res) => {
  try {
      const blogs = await blogsCollection.find({}).toArray();
      res.status(200).json(blogs);
  } catch (error) {
      res.status(500).json({ message: "Server error" });
  }
});
app.put("/blogs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { image, title, description, details, category, author } = req.body;
  
      const result = await blogsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { image, title, description, details, category, author } }
      );
  
      if (result.modifiedCount === 1) {
        res.status(200).json({ message: "Blog updated successfully" });
      } else {
        res.status(404).json({ message: "Blog not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  app.delete("/blogs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await blogsCollection.deleteOne({ _id: new ObjectId(id) });
  
      if (result.deletedCount === 1) {
        res.status(200).json({ message: "Blog deleted successfully" });
      } else {
        res.status(404).json({ message: "Blog not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
  // POST - Add Our Clients (Single Image)
  app.post("/clients", imageUpload.single("image"), async (req, res) => {
    try {
      if (!req.file || !req.file.path) {
        return res.status(400).json({ message: "No image file uploaded." });
      }
  
      const imageUrl = req.file.path; // Cloudinary URL
  
      const newClient = {
        imageUrl,
        createdAt: new Date(),
      };
  
      const result = await clientsCollection.insertOne(newClient);
  
      if (result.insertedId) {
        res.status(201).json({ message: "Client image uploaded successfully" });
      } else {
        res.status(500).json({ message: "Failed to add client" });
      }
    } catch (error) {
      console.error("Error uploading client image:", error);
      res.status(500).json({ message: "Server error" });
    }
  });
  
  // GET - Retrieve All Clients
  app.get("/clients", async (req, res) => {
    try {
      const clients = await clientsCollection.find({}).toArray();
      res.status(200).json(clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ message: "Server error" });
    }
  });
  
// Add imageUpload middleware
app.put("/clients/:id", imageUpload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "No image file uploaded." });
    }

    const imageUrl = req.file.path; // Cloudinary path

    const result = await clientsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Client updated successfully" });
    } else {
      res.status(404).json({ message: "Client not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating client:", error);
    res.status(500).json({ message: "Server error" });
  }
});

  
  // DELETE - Delete a Client by ID
  app.delete("/clients/:id", async (req, res) => {
    try {
      const { id } = req.params;
  
      const result = await clientsCollection.deleteOne({ _id: new ObjectId(id) });
  
      if (result.deletedCount > 0) {
        res.status(200).json({ message: "Client deleted successfully" });
      } else {
        res.status(404).json({ message: "Client not found" });
      }
    } catch (error) {
      console.error("Error deleting client:", error);
      res.status(500).json({ message: "Server error" });
    }
  }); 
// Team
app.post("/team", async (req, res) => {
  try {
    const { name, position, image } = req.body;

    if (!name || !image || !position) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const teamCollection = database.collection("team");
    const result = await teamCollection.insertOne({
      name,
      position,
      image, // This is now a Cloudinary URL string
    });

    res.status(201).json({ success: true, message: "Team member added successfully", result });
  } catch (error) {
    console.error("Error adding team member:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

  app.get("/team", async (req, res) => {
    try {
      const teamCollection = database.collection("team"); // Ensure you have a 'team' collection
      const teamMembers = await teamCollection.find({}).toArray();
      res.status(200).json(teamMembers);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ message: "Server error" });
    }
  });
  app.delete("/team/:id", async (req, res) => {
    const id = req.params.id;
    const result = await teamCollection.deleteOne({ _id: new ObjectId(id) });
    res.json(result);
});
app.put("/team/:id", imageUpload.single("image"), async (req, res) => {
  const id = req.params.id;
  const { name, title, linkedin } = req.body;

  let updateFields = {
    name,
    title,
    linkedin,
  };

  if (req.file?.path) {
    updateFields.image = req.file.path;
  }

  const result = await teamCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: updateFields }
  );

  res.send(result);
});

// Testimonials Route - POST
app.post("/testimonials", async (req, res) => {
  try {
    const { text, author, position } = req.body;

    // Ensure all required fields are provided
    if (!text || !author || !position) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newTestimonial = {
      text,
      author,
      position,
      date: new Date(),
    };

    const testimonialsCollection = database.collection("testimonials");
    const result = await testimonialsCollection.insertOne(newTestimonial);

    if (result.insertedId) {
      res.status(201).json({ message: "Testimonial added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add testimonial" });
    }
  } catch (error) {
    console.error("Error adding testimonial:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/testimonials", async (req, res) => {
  try {
    const testimonialsCollection = database.collection("testimonials");
    const testimonials = await testimonialsCollection.find().toArray();

    if (testimonials.length > 0) {
      res.status(200).json(testimonials);
    } else {
      res.status(404).json({ message: "No testimonials found" });
    }
  } catch (error) {
    console.error("Error retrieving testimonials:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/testimonials/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { text, author, position } = req.body;

    if (!text || !author || !position) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updatedTestimonial = {
      text,
      author,
      position,
      date: new Date(),
    };

    const testimonialsCollection = database.collection("testimonials");
    const result = await testimonialsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updatedTestimonial }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Testimonial updated successfully" });
    } else {
      res.status(404).json({ message: "Testimonial not found" });
    }
  } catch (error) {
    console.error("Error updating testimonial:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/testimonials/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const testimonialsCollection = database.collection("testimonials");
    const result = await testimonialsCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Testimonial deleted successfully" });
    } else {
      res.status(404).json({ message: "Testimonial not found" });
    }
  } catch (error) {
    console.error("Error deleting testimonial:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// Heroes POST Route
app.post("/heroes", imageUpload.single("image"), async (req, res) => {
  try {
    const { title, description } = req.body;
    const image = req.file?.path; // Uploaded image URL from Cloudinary

    if (!title || !description || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newHero = {
      title,
      description,
      image,
      dateAdded: new Date(),
    };

    const result = await heroesCollection.insertOne(newHero);
    res.status(201).json({ message: "Hero added successfully", result });
  } catch (error) {
    console.error("Error uploading hero:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/heroes", async (req, res) => {
  try {
    const heroes = await heroesCollection.find({}).toArray();
    res.status(200).json(heroes);
  } catch (error) {
    console.error("Error fetching heroes:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/heroes/:id", imageUpload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const image = req.file?.path || req.body.image; // Use uploaded file if available, otherwise keep existing URL

    if (!title || !description || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updatedHero = await heroesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { title, description, image } }
    );

    if (updatedHero.modifiedCount > 0) {
      res.status(200).json({ message: "Hero updated successfully" });
    } else {
      res.status(404).json({ message: "Hero not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating hero:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/heroes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await heroesCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Hero deleted successfully" });
    } else {
      res.status(404).json({ message: "Hero not found" });
    }
  } catch (error) {
    console.error("Error deleting hero:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST Route - Add About Section
app.post("/about", async (req, res) => {
  try {
    const { image1, image2, title, description } = req.body;
    if (!image1 || !image2 || !title || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newAbout = { image1, image2, title, description, dateAdded: new Date() };
    const result = await aboutCollection.insertOne(newAbout);

    if (result.insertedId) {
      res.status(201).json({ message: "About section added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add about section" });
    }
  } catch (error) {
    console.error("Error adding about section:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/about", async (req, res) => {
  try {
    const aboutData = await aboutCollection.find({}).toArray();
    res.status(200).json(aboutData);
  } catch (error) {
    console.error("Error fetching about data:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/about/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { image1, image2, title, description } = req.body;

    if (!image1 || !image2 || !title || !description) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updatedData = {
      $set: { image1, image2, title, description },
    };

    const result = await aboutCollection.updateOne(
      { _id: new ObjectId(id) }, // Ensure the ID is converted to ObjectId
      updatedData
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "About section updated successfully" });
    } else {
      res.status(404).json({ message: "No changes made or item not found" });
    }
  } catch (error) {
    console.error("Error updating about section:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/about/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const result = await aboutCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "About section deleted successfully" });
    } else {
      res.status(404).json({ message: "Item not found" });
    }
  } catch (error) {
    console.error("Error deleting about section:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Private Label (Single Image URL)
app.post("/private-labels", imageUpload.single("image"), async (req, res) => {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).json({ message: "Image upload failed" });
    }

    const newPrivateLabel = {
      imageUrl: req.file.path, // this is the Cloudinary URL
      createdAt: new Date(),
    };

    const result = await privateLabelCollection.insertOne(newPrivateLabel);

    if (result.insertedId) {
      res.status(201).json({ message: "Private label added successfully", imageUrl: req.file.path });
    } else {
      res.status(500).json({ message: "Failed to add private label" });
    }
  } catch (error) {
    console.error("Error adding private label:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/private-labels", async (req, res) => {
  try {
    const labels = await privateLabelCollection.find({}).toArray();
    res.status(200).json(labels);
  } catch (error) {
    console.error("Error fetching private labels:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/private-labels/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await privateLabelCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Private label updated successfully" });
    } else {
      res.status(404).json({ message: "Private label not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating private label:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/private-labels/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await privateLabelCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Private label deleted successfully" });
    } else {
      res.status(404).json({ message: "Private label not found" });
    }
  } catch (error) {
    console.error("Error deleting private label:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Retails (Single Image URL)
app.post("/retails", async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newRetail = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await retailCollection.insertOne(newRetail);

    if (result.insertedId) {
      res.status(201).json({ message: "Retail added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add retail" });
    }
  } catch (error) {
    console.error("Error adding retail:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/retails", async (req, res) => {
  try {
    const retails = await retailCollection.find({}).toArray(); // ✅ Correct collection
    res.status(200).json(retails);
  } catch (error) {
    console.error("Error fetching retails:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/retails/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await retailCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "retails updated successfully" });
    } else {
      res.status(404).json({ message: "retails not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating retails:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/retails/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await retailCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "retails deleted successfully" });
    } else {
      res.status(404).json({ message: "Private label not found" });
    }
  } catch (error) {
    console.error("Error deleting retails:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add WFS (Single Image URL)
app.post("/wfs", async (req, res) => {
  try {
    const { imageUrl } = req.body; // Only expecting a single image URL

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newWfs = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await wfsCollection.insertOne(newWfs);

    if (result.insertedId) {
      res.status(201).json({ message: "wfs added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add wfs" });
    }
  } catch (error) {
    console.error("Error adding wfs:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/wfs", async (req, res) => {
  try {
    const wfs = await wfsCollection.find({}).toArray();
    res.status(200).json(wfs);
  } catch (error) {
    console.error("Error fetching wfs:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/wfs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await wfsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "WFS updated successfully" });
    } else {
      res.status(404).json({ message: "WFS not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating wfs:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/wfs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await wfsCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "wfs deleted successfully" });
    } else {
      res.status(404).json({ message: "wfs not found" });
    }
  } catch (error) {
    console.error("Error deleting wfs:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Web Development (Single Image URL)
app.post("/web-development", async (req, res) => {
  try {
    const { imageUrl } = req.body; // Only expecting a single image URL

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newWebDevelopment = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await webDevelopmentCollection.insertOne(newWebDevelopment);

    if (result.insertedId) {
      res.status(201).json({ message: "Web development added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add web development" });
    }
  } catch (error) {
    console.error("Error adding web development:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/web-development", async (req, res) => {
  try {
    const development = await webDevelopmentCollection.find({}).toArray();
    res.status(200).json(development);
  } catch (error) {
    console.error("Error fetching web development:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/web-development/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await webDevelopmentCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Web development updated successfully" });
    } else {
      res.status(404).json({ message: "Web development not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating web development:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/web-development/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await webDevelopmentCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Web development deleted successfully" });
    } else {
      res.status(404).json({ message: "Web development not found" });
    }
  } catch (error) {
    console.error("Error deleting web development:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Shopify (Single Image URL)
app.post("/shopify", async (req, res) => {
  try {
    const { imageUrl } = req.body; // Expecting a single image URL

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newShopifyLabel = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await shopifyCollection.insertOne(newShopifyLabel);

    if (result.insertedId) {
      res.status(201).json({ message: "Shopify label added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add Shopify label" });
    }
  } catch (error) {
    console.error("Error adding Shopify label:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/shopify", async (req, res) => {
  try {
    const labels = await shopifyCollection.find({}).toArray();
    res.status(200).json(labels);
  } catch (error) {
    console.error("Error fetching Shopify labels:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/shopify/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await shopifyCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Shopify label updated successfully" });
    } else {
      res.status(404).json({ message: "Shopify label not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating Shopify label:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/shopify/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await shopifyCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Shopify label deleted successfully" });
    } else {
      res.status(404).json({ message: "Shopify label not found" });
    }
  } catch (error) {
    console.error("Error deleting Shopify label:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Creative Design (Single Image URL)
app.post("/creative-designs", async (req, res) => {
  try {
    const { imageUrl } = req.body; // Only expecting a single image URL

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newCreativeDesign = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await creativeDesignCollection.insertOne(newCreativeDesign);

    if (result.insertedId) {
      res.status(201).json({ message: "Creative design added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add creative design" });
    }
  } catch (error) {
    console.error("Error adding creative design:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/creative-designs", async (req, res) => {
  try {
    const designs = await creativeDesignCollection.find({}).toArray();
    res.status(200).json(designs);
  } catch (error) {
    console.error("Error fetching creative designs:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/creative-designs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await creativeDesignCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Creative design updated successfully" });
    } else {
      res.status(404).json({ message: "Creative design not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating creative design:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/creative-designs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await creativeDesignCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Creative design deleted successfully" });
    } else {
      res.status(404).json({ message: "Creative design not found" });
    }
  } catch (error) {
    console.error("Error deleting creative design:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Digital Marketing (Single Image URL)
app.post("/digital-marketing", async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newDigitalMarketing = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await digitalMarketingCollection.insertOne(newDigitalMarketing);

    if (result.insertedId) {
      res.status(201).json({ message: "Digital marketing image added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add digital marketing image" });
    }
  } catch (error) {
    console.error("Error adding digital marketing image:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/digital-marketing", async (req, res) => {
  try {
    const images = await digitalMarketingCollection.find({}).toArray();
    res.status(200).json(images);
  } catch (error) {
    console.error("Error fetching digital marketing images:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/digital-marketing/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await digitalMarketingCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Digital marketing image updated successfully" });
    } else {
      res.status(404).json({ message: "Digital marketing image not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating digital marketing image:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.delete("/digital-marketing/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await digitalMarketingCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Digital marketing image deleted successfully" });
    } else {
      res.status(404).json({ message: "Digital marketing image not found" });
    }
  } catch (error) {
    console.error("Error deleting digital marketing image:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add Product Photography (Single Image URL)
app.post("/product-photography", async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newProduct = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await productPhotographyCollection.insertOne(newProduct);

    if (result.insertedId) {
      res.status(201).json({ message: "Product photography added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add product photography" });
    }
  } catch (error) {
    console.error("Error adding product photography:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/product-photography", async (req, res) => {
  try {
    const photos = await productPhotographyCollection.find({}).toArray();
    res.status(200).json(photos);
  } catch (error) {
    console.error("Error fetching product photography:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/product-photography/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await productPhotographyCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "Product photography updated successfully" });
    } else {
      res.status(404).json({ message: "Item not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating product photography:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/product-photography/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await productPhotographyCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "Product photography deleted successfully" });
    } else {
      res.status(404).json({ message: "Item not found" });
    }
  } catch (error) {
    console.error("Error deleting product photography:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// POST - Add F-Commerce (Single Image URL)
app.post("/f-commerce-service", async (req, res) => {
  try {
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const newItem = {
      imageUrl,
      createdAt: new Date(),
    };

    const result = await fCommerceCollection.insertOne(newItem);

    if (result.insertedId) {
      res.status(201).json({ message: "F-Commerce item added successfully" });
    } else {
      res.status(500).json({ message: "Failed to add F-Commerce item" });
    }
  } catch (error) {
    console.error("Error adding F-Commerce item:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.get("/f-commerce-service", async (req, res) => {
  try {
    const items = await fCommerceCollection.find({}).toArray();
    res.status(200).json(items);
  } catch (error) {
    console.error("Error fetching F-Commerce items:", error);
    res.status(500).json({ message: "Server error" });
  }
});
app.put("/f-commerce-service/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    if (!imageUrl || !imageUrl.trim()) {
      return res.status(400).json({ message: "Image URL is required" });
    }

    const result = await fCommerceCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { imageUrl } }
    );

    if (result.modifiedCount > 0) {
      res.status(200).json({ message: "F-Commerce item updated successfully" });
    } else {
      res.status(404).json({ message: "Item not found or no changes made" });
    }
  } catch (error) {
    console.error("Error updating F-Commerce item:", error);
    res.status(500).json({ message: "Server error" });
  }
});

app.delete("/f-commerce-service/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await fCommerceCollection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount > 0) {
      res.status(200).json({ message: "F-Commerce item deleted successfully" });
    } else {
      res.status(404).json({ message: "Item not found" });
    }
  } catch (error) {
    console.error("Error deleting F-Commerce item:", error);
    res.status(500).json({ message: "Server error" });
  }
});
// Email
app.post("/send-email", async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: email,
    to: process.env.EMAIL_USER,
    subject: `New Contact Form Message: ${subject}`,
    html: `
      <h2>New Message from Contact Form</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong><br/>${message}</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Email sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ message: "Failed to send email." });
  }
});


    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
    res.send("Imagine dream world is running")
})

app.listen(port, () => {
    console.log(`Imagine dream world is running on port ${port}`);
})