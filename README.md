# AirDrop Local (WiFi File Transfer)

A beautiful, local network file transfer application built with React, Vite, Tailwind CSS v4, and Node.js. Transfer files seamlessly between your PC, phone, or any device connected to the same WiFi network.

## Features

- **Blazing Fast Local Transfer**: No internet required, transfers go straight through your local router.
- **Multiple File Upload**: Drag and drop or select multiple files at once.
- **Premium UI**: Dark mode, glassmorphism design with sleek animations.
- **Save Location Picker**: Choose exactly where to save files on supported browsers (using the File System Access API).
- **QR Code Pairing**: Instantly open the app on your phone by scanning the QR code on your PC.
- **Live Progress**: See exact upload progress percentages.
- **File Management**: View, download, and delete files stored in the vault.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS v4, Lucide React (Icons), Axios, React Dropzone.
- **Backend**: Node.js, Express, Multer.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/wifi-file-transfer.git
   cd wifi-file-transfer
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Install frontend dependencies and build the client:
   ```bash
   npm run build
   ```

### Usage

1. Start the server:
   ```bash
   npm start
   ```

2. Look at the terminal output. It will tell you the local network IP (e.g., `http://192.168.1.5:3000`).
3. Open `http://localhost:3000` on your host PC.
4. Scan the QR code displayed on the screen using your phone's camera to instantly connect!

## License

This project is licensed under the MIT License.
