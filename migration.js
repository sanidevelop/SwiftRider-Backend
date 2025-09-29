const mongoose = require("mongoose");
require("dotenv").config();

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const deliveries = await mongoose.connection.collection("deliveries").find().toArray();

    for (const d of deliveries) {
      const pickup = d.pickup?.address || (typeof d.pickup === "string" ? d.pickup : JSON.stringify(d.pickup));
      const dropoff = d.dropoff?.address || (typeof d.dropoff === "string" ? d.dropoff : JSON.stringify(d.dropoff));

      await mongoose.connection.collection("deliveries").updateOne(
        { _id: d._id },
        {
          $set: {
            pickup: pickup,
            dropoff: dropoff
          }
        }
      );
    }

    console.log("✅ Migration complete!");
    process.exit();
  } catch (err) {
    console.error("❌ Migration failed:", err);
    process.exit(1);
  }
}

migrate();
