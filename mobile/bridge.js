// Phone-only behaviour, bundled into www/bridge.js by prepare.js.
import { App } from '@capacitor/app';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

// Phones can't save a file from a download link, so CSV export opens the share sheet instead.
async function shareFile(name, blobUrl) {
  const data = await (await fetch(blobUrl)).text();
  const { uri } = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
  await Share.share({ title: name, files: [uri] });
}
const click = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () {
  if (!this.download || !this.href.startsWith('blob:')) return click.call(this);
  shareFile(this.download, this.href).catch(err => {
    if (!/cancel/i.test(err.message)) window.toast('Export failed: ' + err.message);
  });
};

// Android back button: close a dialog, then go to the dashboard, then leave the app.
App.addListener('backButton', () => {
  if (document.querySelector('.modal-back.open')) window.closeModals();
  else if (!document.querySelector('#view-dashboard.active')) window.setTab('dashboard');
  else App.exitApp();
});
