import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import Paper from '@mui/material/Paper';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

function App() {
  const fileInput = useRef<HTMLInputElement>(null);
  const docxPreview = useRef<HTMLDivElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setPreviewError(false);
    if (!selectedFile) return;
    let cancelled = false;
    const container = docxPreview.current;
    if (!container) return;

    container.replaceChildren();
    void import('docx-preview')
      .then(({ renderAsync }) => {
        if (cancelled) return;
        return renderAsync(selectedFile, container, undefined, {
          inWrapper: true,
          breakPages: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          ignoreLastRenderedPageBreak: false,
        });
      })
      .then(() => {
        if (cancelled) container.replaceChildren();
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error('Unable to preview the selected Word document.', error);
        setPreviewError(true);
      });

    return () => {
      cancelled = true;
      container.replaceChildren();
    };
  }, [selectedFile]);

  return (
    <>
      <CssBaseline />
      <Box
        component="main"
        sx={{
          minHeight: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: selectedFile ? 'flex-start' : 'center',
          px: 2,
          py: selectedFile ? 2 : 6,
          bgcolor: '#f4f6fb',
          backgroundImage: 'radial-gradient(circle at 50% 0%, #e6ecff, transparent 55%)',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: selectedFile ? 1600 : 400,
            display: 'grid',
            gridTemplateColumns: selectedFile
              ? { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) 320px' }
              : 'minmax(0, 1fr)',
            alignItems: 'start',
            gap: 3,
          }}
        >
          {selectedFile && (
            <Paper
              component="section"
              aria-label="Document preview"
              elevation={0}
              sx={{
                minWidth: 0,
                p: 0,
                border: 0,
                borderRadius: 0,
                boxShadow: 'none',
                bgcolor: 'transparent',
              }}
            >
              <Box
                sx={{
                  width: 'fit-content',
                  maxWidth: '100%',
                  mx: 'auto',
                  overflowX: 'auto',
                }}
              >
                <Box
                  ref={docxPreview}
                  aria-label={`Preview of ${selectedFile.name}`}
                  sx={{
                    width: 'max-content',
                    minWidth: '794px',
                    '& .docx-wrapper': {
                      padding: '0 !important',
                      background: 'transparent !important',
                      gap: 2,
                    },
                    '& .docx': {
                      margin: '0 auto !important',
                      boxShadow: 'none !important',
                      outline: '1px solid #dce1ea',
                      outlineOffset: '-1px',
                    },
                  }}
                />
              </Box>
              {previewError && (
                <Typography role="alert" sx={{ mt: 2, color: 'error.main' }}>
                  This Word document could not be previewed. Try another file.
                </Typography>
              )}
            </Paper>
          )}

          <Paper
            component="aside"
            elevation={0}
            sx={{
              p: { xs: 3, sm: 4 },
              border: '1px solid',
              borderColor: '#e5e9f2',
              borderRadius: 3,
              boxShadow: '0 20px 60px rgba(37, 50, 90, 0.08)',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 64,
                height: 64,
                mx: 'auto',
                mb: 3,
                borderRadius: 3,
                bgcolor: '#edf1ff',
                color: '#4b5fc7',
              }}
            >
              <SvgIcon aria-hidden="true" sx={{ fontSize: 30 }}>
                <path d="M5 20h14v-2H5v2zm7-16-5 5 1.41 1.41L11 7.83V16h2V7.83l2.59 2.58L17 9l-5-5z" />
              </SvgIcon>
            </Box>
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, color: '#192440' }}>
              Upload your resume
            </Typography>
            <Typography sx={{ mt: 1.5, mb: 4, color: '#63708a' }}>
              {selectedFile ? 'Your selected file' : 'Choose a Word document (.docx).'}
            </Typography>
            {selectedFile && (
              <Box
                sx={{
                  mb: 3,
                  p: 2,
                  textAlign: 'left',
                  border: '1px solid #e5e9f2',
                  borderRadius: 2,
                  bgcolor: '#fafbff',
                }}
              >
                <Typography sx={{ overflowWrap: 'anywhere', fontWeight: 600, color: '#192440' }}>
                  {selectedFile.name}
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5, color: '#63708a' }}>
                  Word (.docx) · {(selectedFile.size / 1024).toFixed(1)} KB
                </Typography>
              </Box>
            )}
            <Button
              variant="contained"
              size="large"
              onClick={() => fileInput.current?.click()}
              sx={{
                px: 4,
                py: 1.25,
                borderRadius: 2,
                bgcolor: '#4b5fc7',
                boxShadow: 'none',
                fontWeight: 600,
                textTransform: 'none',
                '&:hover': { bgcolor: '#3e50b0', boxShadow: 'none' },
              }}
            >
              {selectedFile ? 'Choose another file' : 'Upload file'}
            </Button>
            {uploadError && (
              <Typography role="alert" sx={{ mt: 2, color: 'error.main' }}>
                {uploadError}
              </Typography>
            )}
            <input
              ref={fileInput}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                event.target.value = '';
                if (!file.name.toLowerCase().endsWith('.docx')) {
                  setUploadError('Only Word documents (.docx) are supported. Save older .doc files as .docx first.');
                  return;
                }
                setUploadError(null);
                setSelectedFile(file);
              }}
            />
          </Paper>
        </Box>
      </Box>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
