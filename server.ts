import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import zxcvbn from "zxcvbn";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/analyze", (req, res) => {
    const { password, history = [] } = req.body;
    
    if (!password) {
      return res.status(400).json({ error: "Password is required" });
    }

    // 1. Entropy & Scoring using zxcvbn
    const result = zxcvbn(password);
    const entropy = Math.round(Math.log2(result.guesses));
    
    // 2. Custom Pattern Detection
    const patterns = [];
    
    // Sequential Characters
    if (/(abcde|bcdef|cdefg|defgh|efghi|fghij|ghijk|hijkl|ijklm|jklmn|klmno|lmnop|mnopq|nopqr|opqrs|pqrst|qrstu|rstuv|stuvw|tuvwx|uvwxy|vwxyz|01234|12345|23456|34567|45678|56789)/i.test(password)) {
      patterns.push("Sequential characters detected");
    }

    // Repeated Substrings
    const repeats = password.match(/(.+?)\1+/g);
    if (repeats) {
      patterns.push("Repeated patterns detected");
    }

    // Common Structures (Simplified check)
    if (/^[A-Z][a-z]+[@#!$%^&*][0-9]+$/.test(password)) {
      patterns.push("Generic structure detected (Name@123)");
    }

    // 3. Behavioral Analysis (Comparison with history)
    const behaviors = [];
    if (history.length > 0) {
      const last = history[history.length - 1];
      
      // Check for simple increments
      const lastDigits = last.match(/\d+$/);
      const currDigits = password.match(/\d+$/);
      if (lastDigits && currDigits && parseInt(currDigits[0]) > parseInt(lastDigits[0])) {
        behaviors.push("Incremental numbering tendency detected");
      }

      // Shared prefix/suffix
      const getPrefix = (p: string) => p.substring(0, 3);
      if (getPrefix(last) === getPrefix(password)) {
        behaviors.push("Consistent prefix habit detected");
      }
    }

    // 4. Brute Force Simulation
    // Offline fast hashing (100B/sec) vs Online (10/sec)
    const crackTimes = result.crack_times_display;

    res.json({
      score: result.score,
      entropy: entropy,
      patterns,
      behaviors,
      feedback: result.feedback,
      crackTimes,
      metrics: [
        { name: 'Entropy', value: entropy },
        { name: 'Length', value: password.length * 5 }, // Normalized for graph
        { name: 'Complexity', value: result.score * 25 }
      ]
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
