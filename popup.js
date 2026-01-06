const toggle = document.getElementById('toggle');
const maskToggle = document.getElementById('maskToggle');
const currencySelect = document.getElementById('currencySelect');

chrome.storage.sync.get({ enabled: true, masking: false, currency: 'INR' }, (data) => {
  toggle.checked = data.enabled;
  maskToggle.checked = data.masking;
  currencySelect.value = data.currency;
});

function update() {
  const settings = { 
    enabled: toggle.checked, 
    masking: maskToggle.checked, 
    currency: currencySelect.value 
  };
  chrome.storage.sync.set(settings, () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) chrome.tabs.sendMessage(tabs[0].id, { action: "update", ...settings });
    });
  });
}

toggle.addEventListener('change', update);
maskToggle.addEventListener('change', update);
currencySelect.addEventListener('change', update);