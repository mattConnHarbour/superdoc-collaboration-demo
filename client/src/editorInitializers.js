import { SuperDoc } from 'superdoc';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket'
import { Editor, getStarterExtensions, SuperToolbar } from 'superdoc/super-editor';

// Default document
import sampleDocument from '/sample-document.docx?url';

// Base configuration shared by both editor types
const createBaseConfig = ({ documentId, wsUrl, user }) => ({
  selector: '#superdoc',
  toolbar: '#superdoc-toolbar',
  documentId,
  user,
  pagination: true,
  colors: ['#a11134', '#2a7e34', '#b29d11', '#2f4597', '#ab5b22'],
  collaboration: {
    url: `${wsUrl}/doc`,
    token: 'token'
  }
});

export const initSuperDoc = ({
  documentId,
  wsUrl,
  user,
  handleImageUpload,
  onAwarenessUpdate,
  setupMediaObserver
}) => {
  const baseConfig = createBaseConfig({ documentId, wsUrl, user });
  
  const superdoc = new SuperDoc({
    ...baseConfig,
    document: {
      id: baseConfig.documentId,
      type: 'docx',
      isNewFile: false,
    },
    modules: {
      collaboration: baseConfig.collaboration,
    },
    handleImageUpload,
    onAwarenessUpdate,
    onReady: (event) => {
      const editor = event.superdoc.activeEditor;
      const ydoc = event.superdoc.ydoc;
      if (ydoc && editor) {
        setupMediaObserver(ydoc, editor);
      }
    },
  });

  return {
    instance: superdoc,
    destroy: () => superdoc.destroy()
  };
};

export const initSuperEditor = async ({
  documentId,
  wsUrl,
  user,
  handleImageUpload,
  onAwarenessUpdate,
  setupMediaObserver
}) => {
  const baseConfig = createBaseConfig({ documentId, wsUrl, user });
  
  // Load sample document
  const response = await fetch(sampleDocument);
  const fileBlob = await response.blob();
  const fileObject = new File([fileBlob], 'sample-document.docx', {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });
  
  const [content, _, mediaFiles, fonts] = await Editor.loadXmlData(fileObject);
  
  // Create Y.js document
  const ydoc = new Y.Doc();
  
  // Create collaboration provider
  const collaborationProvider = new WebsocketProvider(
    baseConfig.collaboration.url,
    baseConfig.documentId,
    ydoc
  );

  // Set up awareness updates
  collaborationProvider.awareness.on('change', (changes) => {
    const states = [];
    collaborationProvider.awareness.getStates().forEach((state, clientId) => {
      if (state.user) {
        states.push({
          clientId,
          ...state.user
        });
      }
    });
    
    onAwarenessUpdate({
      states,
      added: Array.from(changes.added),
      removed: Array.from(changes.removed)
    });
  });

  // Set user awareness
  collaborationProvider.awareness.setLocalStateField('user', baseConfig.user);

  // Create editor instance
  const editor = new Editor({
    ydoc,
    collaborationProvider,
    user: baseConfig.user,
    element: document.querySelector(baseConfig.selector),
    extensions: getStarterExtensions(),
    mode: 'docx',
    pagination: baseConfig.pagination,
    documentId: baseConfig.documentId,
    content,
    mediaFiles,
    fonts
  });

  // Create toolbar
  const toolbar = new SuperToolbar({
    selector: baseConfig.toolbar,
    editor
  });

  // Set up media observer
  if (ydoc && editor) {
    setupMediaObserver(ydoc, editor);
  }

  return {
    instance: { editor, toolbar, ydoc, collaborationProvider },
    destroy: () => {
      editor.destroy();
      toolbar.destroy();
      collaborationProvider.destroy();
      ydoc.destroy();
    }
  };
};