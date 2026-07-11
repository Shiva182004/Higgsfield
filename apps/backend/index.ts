import express, { response } from "express";
import { CreateAvatarSchema, CreateUserSchema } from "./types";
import { prisma } from "./db";
import bcrypt from "bcrypt";
import { createImage } from "./image";
import { uuid } from "uuidv4";
import { generateVideo } from "./video";

const app = express();
app.use(express.json());
const saltRounds = Number(process.env.BCRYPT_SALT);

const PORT = Number(process.env.PORT) || 3000;

app.post("/api/v1/signup", async (req, res) => {
  try {
    const { success, data } = CreateUserSchema.safeParse(req.body);
    if (!success) {
      res.status(411).json({
        message: "Incorrect Creadentials",
      });
      return;
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        username: data.username,
      },
    });

    if (existingUser) {
      return res.status(411).json({
        message: "User already exists with the username",
      });
    }

    const hashedPassword = await bcrypt.hash(data.password, saltRounds);

    const user = await prisma.user.create({
      data: {
        username: data.username,
        password: hashedPassword,
      },
    });

    res.status(200).json({
      id: user.id,
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

app.post("/api/v1/signin", async (req, res) => {}); //pending

app.post("/api/v1/avatar", async (req, res) => {
  const { success, data } = CreateAvatarSchema.safeParse(req.body);
  if (!success) {
    res.status(411).json({
      message: "Incorrect",
    });
    return;
  }

  const leftProfileId = uuid();
  const rightProfileId = uuid();
  const frontProfileId = uuid();

  await Promise.all([
    createImage(
      "Create a side profile for users for the left side. It should be a high quality portfolio shoot type photo",
      data.image,
      `/assets/${leftProfileId}`,
    ),
    createImage(
      "Create a side profile for users for the right side. It should be a high quality portfolio shoot type photo",
      data.image,
      `/assets/${rightProfileId}`,
    ),
    createImage(
      "Create a side profile for users for the front side. It should be a high quality portfolio shoot type photo",
      data.image,
      `/assets/${frontProfileId}`,
    ),
  ]);

  //put in s3 then put in db
});

app.post("/api/v1/video", (req, res) => {
  await generateVideo(
    "A stunning drone view of the Grand Canyon during a flamboyant sunset that highlights the canyon's colors. The drone slowly flies towards the sun then accelerates, dives and flies inside the canyon",
    ["", "", "", "./output/video.mp4"],
  );
});

app.post("/api/v1/video/:videoId", (req, res) => {});

app.post("/api/v1/videos", (req, res) => {});

app.post("/api/v1/me", (req, res) => {});

app.post("/api/v1/model", (req, res) => {});

app.post("/api/v1/avatar/:avatarId", (req, res) => {});

app.post("/api/v1/avatars", (req, res) => {});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
