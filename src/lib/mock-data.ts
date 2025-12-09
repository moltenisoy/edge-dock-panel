import { RecentFile, BrowserHistory, GalleryImage, DocumentContent, FolderItem } from '@/types'

export const generateRecentFiles = (): RecentFile[] => {
  const now = Date.now()
  return [
    {
      id: '1',
      name: 'Project Proposal.docx',
      path: 'C:\\Users\\User\\Documents\\Project Proposal.docx',
      extension: '.docx',
      size: 245760,
      lastAccessed: now - 1000 * 60 * 15,
      type: 'document'
    },
    {
      id: '2',
      name: 'Budget_2024.xlsx',
      path: 'C:\\Users\\User\\Documents\\Budget_2024.xlsx',
      extension: '.xlsx',
      size: 102400,
      lastAccessed: now - 1000 * 60 * 45,
      type: 'document'
    },
    {
      id: '3',
      name: 'presentation.pptx',
      path: 'C:\\Users\\User\\Downloads\\presentation.pptx',
      extension: '.pptx',
      size: 3145728,
      lastAccessed: now - 1000 * 60 * 120,
      type: 'document'
    },
    {
      id: '4',
      name: 'vacation.jpg',
      path: 'C:\\Users\\User\\Pictures\\vacation.jpg',
      extension: '.jpg',
      size: 2048576,
      lastAccessed: now - 1000 * 60 * 180,
      type: 'image'
    },
    {
      id: '5',
      name: 'app.tsx',
      path: 'C:\\Projects\\myapp\\src\\app.tsx',
      extension: '.tsx',
      size: 8192,
      lastAccessed: now - 1000 * 60 * 30,
      type: 'code'
    },
    {
      id: '6',
      name: 'demo_video.mp4',
      path: 'C:\\Users\\User\\Videos\\demo_video.mp4',
      extension: '.mp4',
      size: 15728640,
      lastAccessed: now - 1000 * 60 * 240,
      type: 'video'
    }
  ]
}

export const generateBrowserHistory = (): BrowserHistory[] => {
  const now = Date.now()
  return [
    {
      id: '1',
      title: 'React Documentation',
      url: 'https://react.dev',
      favicon: 'https://react.dev/favicon.ico',
      visitCount: 45,
      lastVisit: now - 1000 * 60 * 10
    },
    {
      id: '2',
      title: 'GitHub',
      url: 'https://github.com',
      favicon: 'https://github.githubassets.com/favicons/favicon.svg',
      visitCount: 128,
      lastVisit: now - 1000 * 60 * 25
    },
    {
      id: '3',
      title: 'Stack Overflow - TypeScript Questions',
      url: 'https://stackoverflow.com',
      favicon: 'https://cdn.sstatic.net/Sites/stackoverflow/Img/favicon.ico',
      visitCount: 67,
      lastVisit: now - 1000 * 60 * 60
    },
    {
      id: '4',
      title: 'MDN Web Docs',
      url: 'https://developer.mozilla.org',
      favicon: 'https://developer.mozilla.org/favicon-48x48.png',
      visitCount: 89,
      lastVisit: now - 1000 * 60 * 90
    },
    {
      id: '5',
      title: 'Tailwind CSS',
      url: 'https://tailwindcss.com',
      favicon: 'https://tailwindcss.com/favicons/favicon-32x32.png',
      visitCount: 34,
      lastVisit: now - 1000 * 60 * 120
    },
    {
      id: '6',
      title: 'YouTube',
      url: 'https://youtube.com',
      favicon: 'https://www.youtube.com/s/desktop/favicon.ico',
      visitCount: 201,
      lastVisit: now - 1000 * 60 * 40
    }
  ]
}

export const generateGalleryImages = (): GalleryImage[] => {
  const now = Date.now()
  const placeholderImages = [
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400',
    'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400',
    'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=400',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400',
    'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=400'
  ]
  
  return placeholderImages.map((url, index) => ({
    id: `img-${index + 1}`,
    name: `IMG_${String(1000 + index).padStart(4, '0')}.jpg`,
    path: `C:\\Users\\User\\Pictures\\IMG_${String(1000 + index).padStart(4, '0')}.jpg`,
    thumbnail: url,
    size: 2048576 + Math.random() * 3145728,
    dateModified: now - 1000 * 60 * 60 * 24 * Math.floor(Math.random() * 30)
  }))
}

export const generateDocumentContent = (): DocumentContent[] => {
  const now = Date.now()
  return [
    {
      id: 'doc-1',
      name: 'Meeting Notes.txt',
      path: 'C:\\Users\\User\\Documents\\Meeting Notes.txt',
      content: `Project Meeting - Q1 2024\n\nAttendees: John, Sarah, Mike, Lisa\n\nAgenda:\n1. Review Q4 results\n2. Discuss new product features\n3. Budget allocation for Q1\n4. Team expansion plans\n\nKey Decisions:\n- Approved hiring of 2 new developers\n- Prioritize mobile app development\n- Increase marketing budget by 15%\n\nAction Items:\n- Sarah: Draft job descriptions by Friday\n- Mike: Prepare mobile app wireframes\n- Lisa: Create marketing plan proposal\n\nNext meeting: January 15, 2024`,
      type: 'txt',
      lastModified: now - 1000 * 60 * 60 * 2
    },
    {
      id: 'doc-2',
      name: 'Recipe - Chocolate Cake.txt',
      path: 'C:\\Users\\User\\Documents\\Recipes\\Recipe - Chocolate Cake.txt',
      content: `CHOCOLATE CAKE RECIPE\n\nIngredients:\n- 2 cups all-purpose flour\n- 2 cups sugar\n- 3/4 cup cocoa powder\n- 2 teaspoons baking soda\n- 1 teaspoon salt\n- 2 eggs\n- 1 cup vegetable oil\n- 1 cup buttermilk\n- 1 cup hot coffee\n\nInstructions:\n1. Preheat oven to 350°F\n2. Mix dry ingredients in large bowl\n3. Add eggs, oil, and buttermilk\n4. Stir in hot coffee\n5. Pour into greased pans\n6. Bake for 30-35 minutes\n\nServes: 12\nPrep time: 15 minutes\nCook time: 35 minutes`,
      type: 'txt',
      lastModified: now - 1000 * 60 * 60 * 24 * 3
    },
    {
      id: 'doc-3',
      name: 'Project Requirements.txt',
      path: 'C:\\Users\\User\\Documents\\Work\\Project Requirements.txt',
      content: `WEB APPLICATION REQUIREMENTS\n\nFunctional Requirements:\n- User authentication and authorization\n- Dashboard with real-time analytics\n- File upload and management\n- Export data to CSV/PDF\n- Email notifications\n- Search and filter functionality\n\nNon-Functional Requirements:\n- Response time < 200ms\n- Support 10,000 concurrent users\n- 99.9% uptime SLA\n- Mobile responsive design\n- WCAG 2.1 Level AA compliance\n\nTechnology Stack:\n- Frontend: React 18, TypeScript\n- Backend: Node.js, Express\n- Database: PostgreSQL\n- Hosting: AWS\n\nTimeline:\n- Phase 1: 8 weeks (MVP)\n- Phase 2: 6 weeks (Feature complete)\n- Phase 3: 4 weeks (Testing & Launch)`,
      type: 'txt',
      lastModified: now - 1000 * 60 * 60 * 12
    }
  ]
}

export const generateFolderContents = (): FolderItem[] => {
  const now = Date.now()
  return [
    {
      id: 'folder-1',
      name: 'Projects',
      path: 'C:\\Users\\User\\Documents\\Projects',
      type: 'folder',
      dateModified: now - 1000 * 60 * 60 * 24
    },
    {
      id: 'file-1',
      name: 'Report_2024.pdf',
      path: 'C:\\Users\\User\\Documents\\Report_2024.pdf',
      type: 'file',
      thumbnail: '📄',
      size: 512000,
      dateModified: now - 1000 * 60 * 60 * 48
    },
    {
      id: 'file-2',
      name: 'Screenshot_01.png',
      path: 'C:\\Users\\User\\Documents\\Screenshot_01.png',
      type: 'file',
      thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=100',
      size: 1024000,
      dateModified: now - 1000 * 60 * 30
    },
    {
      id: 'folder-2',
      name: 'Archive',
      path: 'C:\\Users\\User\\Documents\\Archive',
      type: 'folder',
      dateModified: now - 1000 * 60 * 60 * 24 * 7
    },
    {
      id: 'file-3',
      name: 'invoice_march.xlsx',
      path: 'C:\\Users\\User\\Documents\\invoice_march.xlsx',
      type: 'file',
      thumbnail: '📊',
      size: 256000,
      dateModified: now - 1000 * 60 * 60 * 6
    },
    {
      id: 'file-4',
      name: 'presentation.pptx',
      path: 'C:\\Users\\User\\Documents\\presentation.pptx',
      type: 'file',
      thumbnail: '📽️',
      size: 3072000,
      dateModified: now - 1000 * 60 * 120
    }
  ]
}

export const getFileIcon = (extension: string): string => {
  const icons: Record<string, string> = {
    '.txt': '📄',
    '.doc': '📝',
    '.docx': '📝',
    '.pdf': '📕',
    '.xlsx': '📊',
    '.xls': '📊',
    '.pptx': '📽️',
    '.ppt': '📽️',
    '.jpg': '🖼️',
    '.jpeg': '🖼️',
    '.png': '🖼️',
    '.gif': '🖼️',
    '.mp4': '🎬',
    '.avi': '🎬',
    '.mov': '🎬',
    '.mp3': '🎵',
    '.wav': '🎵',
    '.tsx': '⚛️',
    '.ts': '📘',
    '.js': '📜',
    '.jsx': '⚛️',
    '.css': '🎨',
    '.html': '🌐',
    '.json': '📋',
    '.md': '📖'
  }
  return icons[extension.toLowerCase()] || '📄'
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Math.round(bytes / Math.pow(k, i) * 100) / 100} ${sizes[i]}`
}

export const getRelativeTime = (timestamp: number): string => {
  const now = Date.now()
  const diff = now - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'just now'
}
