import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const app = express();
app.use(cors());
app.use(bodyParser.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CLIPS_PATH = `"C:\\Program Files\\SSS\\CLIPS 6.4.2\\CLIPSDOS.exe"`;
const KB_PATH = path.join(__dirname, "plant_care_kb.clp").replace(/\\/g, "/");

// Plant database - matches CLIPS knowledge base
const PLANT_DATABASE = {
  pothos: {
    name: "pothos",
    scientificName: "Epipremnum aureum",
    waterFrequency: "weekly",
    lightRequirement: "low-light",
    humidityPreference: "moderate",
    temperaturePreference: "moderate",
    toxicToPets: "yes",
    nativeHabitat: "tropical",
  },
  snakeplant: {
    name: "snakeplant",
    scientificName: "Sansevieria trifasciata",
    waterFrequency: "bi-weekly",
    lightRequirement: "low-light",
    humidityPreference: "low",
    temperaturePreference: "moderate",
    toxicToPets: "yes",
    nativeHabitat: "desert",
  },
  spiderplant: {
    name: "spiderplant",
    scientificName: "Chlorophytum comosum",
    waterFrequency: "weekly",
    lightRequirement: "medium-light",
    humidityPreference: "moderate",
    temperaturePreference: "moderate",
    toxicToPets: "no",
    nativeHabitat: "tropical",
  },
  zzplant: {
    name: "zzplant",
    scientificName: "Zamioculcas zamiifolia",
    waterFrequency: "bi-weekly",
    lightRequirement: "low-light",
    humidityPreference: "low",
    temperaturePreference: "warm",
    toxicToPets: "yes",
    nativeHabitat: "tropical",
  },
  monstera: {
    name: "monstera",
    scientificName: "Monstera deliciosa",
    waterFrequency: "weekly",
    lightRequirement: "bright-indirect",
    humidityPreference: "high",
    temperaturePreference: "warm",
    toxicToPets: "yes",
    nativeHabitat: "rainforest",
  },
  peacelily: {
    name: "peacelily",
    scientificName: "Spathiphyllum",
    waterFrequency: "twice-weekly",
    lightRequirement: "medium-light",
    humidityPreference: "high",
    temperaturePreference: "moderate",
    toxicToPets: "yes",
    nativeHabitat: "tropical",
  },
  rubberplant: {
    name: "rubberplant",
    scientificName: "Ficus elastica",
    waterFrequency: "weekly",
    lightRequirement: "bright-indirect",
    humidityPreference: "moderate",
    temperaturePreference: "warm",
    toxicToPets: "yes",
    nativeHabitat: "tropical",
  },
  philodendron: {
    name: "philodendron",
    scientificName: "Philodendron hederaceum",
    waterFrequency: "weekly",
    lightRequirement: "medium-light",
    humidityPreference: "high",
    temperaturePreference: "moderate",
    toxicToPets: "yes",
    nativeHabitat: "rainforest",
  },
  calathea: {
    name: "calathea",
    scientificName: "Calathea ornata",
    waterFrequency: "twice-weekly",
    lightRequirement: "medium-light",
    humidityPreference: "high",
    temperaturePreference: "warm",
    toxicToPets: "no",
    nativeHabitat: "rainforest",
  },
  fern: {
    name: "fern",
    scientificName: "Nephrolepis exaltata",
    waterFrequency: "twice-weekly",
    lightRequirement: "medium-light",
    humidityPreference: "high",
    temperaturePreference: "moderate",
    toxicToPets: "no",
    nativeHabitat: "rainforest",
  },
  orchid: {
    name: "orchid",
    scientificName: "Phalaenopsis",
    waterFrequency: "weekly",
    lightRequirement: "bright-indirect",
    humidityPreference: "high",
    temperaturePreference: "moderate",
    toxicToPets: "no",
    nativeHabitat: "tropical",
  },
  aloevera: {
    name: "aloevera",
    scientificName: "Aloe barbadensis",
    waterFrequency: "bi-weekly",
    lightRequirement: "bright-indirect",
    humidityPreference: "low",
    temperaturePreference: "warm",
    toxicToPets: "yes",
    nativeHabitat: "desert",
  },
  jadeplant: {
    name: "jadeplant",
    scientificName: "Crassula ovata",
    waterFrequency: "bi-weekly",
    lightRequirement: "bright-indirect",
    humidityPreference: "low",
    temperaturePreference: "moderate",
    toxicToPets: "yes",
    nativeHabitat: "desert",
  },
  dracaena: {
    name: "dracaena",
    scientificName: "Dracaena fragrans",
    waterFrequency: "weekly",
    lightRequirement: "medium-light",
    humidityPreference: "moderate",
    temperaturePreference: "moderate",
    toxicToPets: "yes",
    nativeHabitat: "tropical",
  },
};

function runCLIPS(clipsScript, callback) {
  const tempFile = path.join(__dirname, "temp_run.clp");
  const outputFile = path.join(__dirname, "clips_output.txt");

  if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);

  const outputFileCLIPS = outputFile.replace(/\\/g, "/");

  const fullScript = `(load "${KB_PATH}")
(reset)
(open "${outputFileCLIPS}" output "w")
${clipsScript}
(run)
(close output)
(exit)`;

  fs.writeFileSync(tempFile, fullScript);

  const command = `${CLIPS_PATH} < "${tempFile}"`;

  exec(command, (error, stdout, stderr) => {
    fs.unlinkSync(tempFile);

    if (error) {
      console.error("CLIPS Error:", error);
      return callback({ error: error.message }, null);
    }

    if (stderr) {
      console.warn("CLIPS Warning:", stderr);
    }

    // Read diagnosis result from output file
    if (fs.existsSync(outputFile)) {
      const result = fs.readFileSync(outputFile, "utf-8").trim();
      fs.unlinkSync(outputFile);
      callback(null, result);
    } else {
      callback({ error: "No output generated" }, null);
    }
  });
}

app.post("/complete-analysis", (req, res) => {
  const {
    plantName,
    roomType,
    windowDirection,
    windowDistance,
    humidityFeel,
    temperatureFeel,
    hasPets,
    season,
    heatingCooling,
    symptoms,
  } = req.body;

  const plantData = PLANT_DATABASE[plantName];

  if (!plantData) {
    console.error("Plant not found in database:", plantName);
    return res
      .status(400)
      .json({ error: `Plant '${plantName}' not found in database` });
  }

  console.log("Plant data found:", plantData.name);

  // Build symptom assertions
  let symptomAssertions = "";
  if (symptoms && symptoms.length > 0) {
    symptomAssertions = symptoms
      .map(
        (symptom) =>
          `(assert (symptom (type ${symptom}) (severity moderate) (duration recent)))`
      )
      .join("\n");
  }

  // Build CLIPS script - ONLY assert the selected plant
  const clipsScript = `
; Assert environment based on home description
(assert (home-environment 
    (room-type ${roomType})
    (window-direction ${windowDirection})
    (window-distance ${windowDistance})
    (humidity-feel ${humidityFeel})
    (temperature-feel ${temperatureFeel})
    (has-pets ${hasPets})
    (season ${season})
    (heating-cooling ${heatingCooling})))

; Assert ONLY the selected plant (no deffacts, no other plants)
(assert (plant 
    (name ${plantData.name})
    (scientific-name "${plantData.scientificName}")
    (water-frequency ${plantData.waterFrequency})
    (light-requirement ${plantData.lightRequirement})
    (humidity-preference ${plantData.humidityPreference})
    (temperature-preference ${plantData.temperaturePreference})
    (toxic-to-pets ${plantData.toxicToPets})
    (native-habitat ${plantData.nativeHabitat})))

(printout output "Selected Plant: ${plantData.name}" crlf)
(printout output "Scientific Name: ${plantData.scientificName}" crlf)

; Assert symptoms if any
${symptomAssertions}

; Print header
(printout output crlf)
(printout output "EXPERT SYSTEM ANALYSIS" crlf)
(printout output crlf)`;

  runCLIPS(clipsScript, (error, result) => {
    if (error) {
      console.error("Analysis Error:", error);
      return res.status(500).json({ error: error.error });
    }
    console.log("Analysis complete!");
    res.json({ result });
  });
});


app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Smart Indoor Plant Care Expert System is running!",
    clipspath: CLIPS_PATH,
    kbpath: KB_PATH,
  });
});


app.get("/test-clips", (req, res) => {
  const testScript = `(printout output "CLIPS is working correctly!" crlf)`;

  runCLIPS(testScript, (error, result) => {
    if (error) {
      return res.status(500).json({
        status: "ERROR",
        message: "CLIPS is not working properly",
        error: error.error,
      });
    }
    res.json({
      status: "SUCCESS",
      message: "CLIPS is working correctly!",
      output: result,
    });
  });
});


app.get("/plants-list", (req, res) => {
  const clipsScript = `
(bind ?plant-count 0)
(printout output "Available Indoor Plants:" crlf)
(printout output "=========================" crlf)
(do-for-all-facts ((?p plant)) TRUE
    (bind ?plant-count (+ ?plant-count 1))
    (printout output ?plant-count ". " ?p:name " - " ?p:difficulty " (" ?p:scientific-name ")" crlf))
(printout output "=========================" crlf)
(printout output "Total plants in database: " ?plant-count crlf)`;

  runCLIPS(clipsScript, (error, result) => {
    if (error) {
      return res.status(500).json({ error: error.error });
    }
    res.json({ result });
  });
});


const PORT = 5000;
app.listen(PORT, () => {
  console.log("\n========================================");
  console.log("Smart Indoor Plant Care Advisor");
  console.log("Expert System with Chain Reasoning");
  console.log("========================================");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Knowledge Base: ${KB_PATH}`);
  console.log(`CLIPS: ${CLIPS_PATH}`);
  console.log("========================================");
  console.log("\nAvailable Endpoints:");
  console.log("   POST /complete-analysis - Main expert system");
  console.log("   GET  /health           - Health check");
  console.log("   GET  /test-clips       - Test CLIPS installation");
  console.log("   GET  /plants-list      - View all plants");
  console.log("========================================\n");
});
