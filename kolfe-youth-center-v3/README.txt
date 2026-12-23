አጠቃቀም: Node.js 22.13+ ጭነው  node server.js  ከዚያ http://localhost:3000
የሙከራ መግቢያ: admin / ABCDEFfdase@20076A   librarian / Library@Test2026
Deploy (Render, Railway, VPS, cPanel Node): Start command = node server.js (Build command አያስፈልግም)
Docker: docker build -t kk . && docker run -p 3000:3000 -v kkdata:/app/data kk
አስፈላጊ: ቋሚ ዲስክ (persistent disk) ያዘጋጁ፤ DATA_DIR ወደዚያ ያመልክት። ካልሆነ የተጫነው ሁሉ ይጠፋል።
ለእውነተኛ አገልግሎት: data ፎልደሩን ሰርዘው ADMIN_PASSWORD አዲስ ያድርጉ፣ የlibrarian ሙከራ አካውንትን ከፓነሉ ይሰርዙ።
Static hosting (GitHub Pages, Netlify) አይሠራም።
