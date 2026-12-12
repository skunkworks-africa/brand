const status = document.getElementById('logo-download-status');
document.querySelectorAll('[data-logo-png]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = 'Preparing your transparent PNG…';
    try {
      const image = new Image();
      image.src = button.dataset.logoPng;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth * 2;
      canvas.height = image.naturalHeight * 2;
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG export failed');
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = button.dataset.logoPng.split('/').pop().replace('.svg', '.png');
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = 'Your PNG download is ready.';
    } catch {
      status.textContent = 'The PNG could not be prepared. Download the SVG instead, or try again.';
    } finally {
      button.disabled = false;
    }
  });
});
