const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));
app.use(express.json());

// Route to handle video download
app.post('/download', async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    // Use yt-dlp to get info and download
    const command = `yt-dlp -F --get-url "${url}"`;

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('Error:', stderr);
        return res.status(500).json({ error: 'Failed to process video' });
      }

      const formats = stdout.split('\n').filter(line => line.trim());
      const firstFormat = formats[0];

      if (!firstFormat) {
        return res.status(400).json({ error: 'No formats found' });
      }

      // Return direct download link
      res.json({
        success: true,
        downloadUrl: firstFormat,
        title: 'Video Title',
        thumbnail: ''
      });
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});