let isRoundingEnabled = true;
let isMaskingEnabled = false;
let selectedCurrency = 'INR';

const currencyMap = {
  'INR': { symbol: '₹', locale: 'en-IN' },
  'USD': { symbol: '$', locale: 'en-US' },
  'EUR': { symbol: '€', locale: 'de-DE' },
  'GBP': { symbol: '£', locale: 'en-GB' }
};

const excludedDomains = [
  'mail.google.com', 
  'docs.google.com', 
  'sheets.google.com', 
  'slack.com', 
  'outlook.live.com', 
  'teams.microsoft.com',
  'bank', 
  'paypal.com'
];

const isSiteSafeToRun = () => {
  const currentHost = window.location.hostname;
  return !excludedDomains.some(domain => currentHost.includes(domain));
};

// --- 1. MASKING LOGIC ---
const applyMaskToElement = (el) => {
  if (isMaskingEnabled) {
    if (!el.classList.contains('price-unmasked')) {
      el.classList.add('price-masked');
    }
    
    el.onclick = (e) => {
      if (isMaskingEnabled && el.classList.contains('price-masked')) {
        e.preventDefault();
        e.stopPropagation();
        el.classList.remove('price-masked');
        el.classList.add('price-unmasked');
      }
    };
  } else {
    el.classList.remove('price-masked', 'price-unmasked');
    el.onclick = null; 
  }
};

// --- 2. ROUNDING LOGIC ---
const roundLogic = (cleanPrice) => {
  let rounded;
  if (cleanPrice % 1 !== 0 || cleanPrice.toString().includes('.')) {
    rounded = Math.ceil(cleanPrice);
  } else if (Math.floor(cleanPrice) % 10 === 9) {
    rounded = Math.ceil((cleanPrice + 1) / 10) * 10;
  } else if (Math.floor(cleanPrice) % 10 === 8) {
    rounded = Math.ceil((cleanPrice + 2) / 10) * 10;
  } else if (Math.floor(cleanPrice) % 100 === 90) {
    rounded = Math.ceil((cleanPrice + 10) / 100) * 100;
  } else if (Math.floor(cleanPrice) % 1000 === 900) {
    rounded = Math.ceil((cleanPrice + 100) / 1000) * 1000;
  } else {
    rounded = cleanPrice;
  }
  return rounded;
};

// --- 3. GENERIC CONTAINER PROCESSOR (New Fix) ---
const processGenericPriceContainer = (root = document.body) => {
  if (!isRoundingEnabled) return;
  const symbols = ['₹', 'Rs.', '$', '€', '£'];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
  let node;

  while (node = walker.nextNode()) {
    const text = node.textContent.trim();
    if (symbols.includes(text) || (text.length < 4 && symbols.some(s => text.includes(s)))) {
      const parent = node.parentElement;
      if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName)) continue;

      // Identify a container (e.g., <bdi> or the flex <div>)
      const container = parent.closest('bdi, div, span, label') || parent;
      if (!container || container.dataset.processed) continue;

      // Reconstruct full price string from container text
      const containerText = container.textContent.replace(/\s/g, '');
      const priceMatch = containerText.match(/([\d,]+(\.\d{2})?)/);

      if (priceMatch) {
        const rawPrice = priceMatch[0];
        const cleanPrice = parseFloat(rawPrice.replace(/,/g, ''));
        
        if (!isNaN(cleanPrice)) {
          const rounded = roundLogic(cleanPrice);
          const config = currencyMap[selectedCurrency];
          const formatted = new Intl.NumberFormat(config.locale).format(rounded);

          // Mark as processed and store original HTML for reversion
          container.dataset.processed = "true";
          if (!container.dataset.originalHtml) container.dataset.originalHtml = container.innerHTML;

          // Surgically update text nodes
          updatePriceNodesSurgically(container, rawPrice, formatted, config.symbol);
          applyMaskToElement(container);
        }
      }
    }
  }
};

const updatePriceNodesSurgically = (container, oldVal, newVal, newSym) => {
  const symbols = ['₹', 'Rs.', '$', '€', '£'];
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
  let n;
  while (n = walker.nextNode()) {
    // Replace symbol if present
    if (symbols.some(s => n.textContent.includes(s))) {
      n.textContent = n.textContent.replace(/(Rs\.?|₹|\$|€|£)/, newSym);
    }
    // Replace number if present
    if (n.textContent.includes(oldVal)) {
      n.textContent = n.textContent.replace(oldVal, newVal);
    }
  }
};

// --- 4. LEGACY PROCESSORS (Amazon/IKEA specific) ---
const processGeneralText = (node) => {
  if (!isRoundingEnabled) return;
  const anyCurrencyRegex = /(Rs\.?|₹|\$|€|£)\s*([\d,]+(\.\d{2})?)/g;
  if (node.textContent && anyCurrencyRegex.test(node.textContent)) {
    const parent = node.parentElement;
    if (!parent || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName) || parent.dataset.processed) return;
    if (!parent.dataset.originalText) parent.dataset.originalText = node.textContent;

    node.textContent = node.textContent.replace(anyCurrencyRegex, (match, symbol, priceStr) => {
      const cleanPrice = parseFloat(priceStr.replace(/,/g, ''));
      if (isNaN(cleanPrice)) return match;
      const rounded = roundLogic(cleanPrice);
      const config = currencyMap[selectedCurrency];
      applyMaskToElement(parent);
      return `${config.symbol}${new Intl.NumberFormat(config.locale).format(rounded)}`;
    });
  }
};

const processSplitPrice = (integerElement) => {
  if (!isRoundingEnabled) return;
  if (!integerElement.dataset.original) integerElement.dataset.original = integerElement.textContent;
  const cleanPrice = parseFloat(integerElement.textContent.replace(/,/g, ''));

  if (!isNaN(cleanPrice)) {
    const rounded = roundLogic(cleanPrice);
    const config = currencyMap[selectedCurrency];
    integerElement.textContent = new Intl.NumberFormat(config.locale).format(rounded);
    const container = integerElement.closest('.pip-price') || integerElement.closest('.plp-price') || integerElement.parentElement;
    if (container) applyMaskToElement(container);
  }
};

const processAmazonBlock = (element) => {
  if (!isRoundingEnabled) return;
  const whole = element.querySelector('.a-price-whole');
  const fraction = element.querySelector('.a-price-fraction');
  const symbolElement = element.querySelector('.a-price-symbol');

  if (whole) {
    if (!whole.dataset.original) whole.dataset.original = whole.textContent;
    const fullText = whole.textContent.trim() + (fraction ? "." + fraction.textContent : "");
    const cleanPrice = parseFloat(fullText.replace(/[^\d.]/g, ''));
    if (!isNaN(cleanPrice)) {
      const rounded = roundLogic(cleanPrice);
      const config = currencyMap[selectedCurrency];
      whole.textContent = new Intl.NumberFormat(config.locale).format(rounded);
      if (symbolElement) symbolElement.textContent = config.symbol;
      if (fraction) fraction.style.display = 'none';
      applyMaskToElement(element);
    }
  }
};

// --- 5. EXECUTION ENGINES ---
const applyAll = (root = document.body) => {
  processGenericPriceContainer(root);
  root.querySelectorAll('.a-price').forEach(processAmazonBlock);
  root.querySelectorAll('.plp-price__integer, .pip-price__integer').forEach(processSplitPrice);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
  let n;
  while (n = walker.nextNode()) {
    processGeneralText(n);
  }
};

const revertAll = () => {
  document.querySelectorAll('[data-processed]').forEach(el => {
    if (el.dataset.originalHtml) el.innerHTML = el.dataset.originalHtml;
    el.removeAttribute('data-processed');
  });
  document.querySelectorAll('.a-price').forEach(block => {
    const whole = block.querySelector('.a-price-whole');
    const fraction = block.querySelector('.a-price-fraction');
    if (whole && whole.dataset.original) whole.textContent = whole.dataset.original;
    if (fraction) fraction.style.display = 'inline';
    block.classList.remove('price-masked', 'price-unmasked');
    block.onclick = null;
  });
  document.querySelectorAll('.plp-price__integer, .pip-price__integer').forEach(el => {
    if (el.dataset.original) el.textContent = el.dataset.original;
    const container = el.closest('.pip-price') || el.closest('.plp-price') || el.parentElement;
    if (container) {
      container.classList.remove('price-masked', 'price-unmasked');
      container.onclick = null;
    }
  });
  document.querySelectorAll('[data-original-text]').forEach(el => {
    el.textContent = el.dataset.originalText;
    el.classList.remove('price-masked', 'price-unmasked');
    el.onclick = null;
  });
};

// --- 6. OBSERVER & INITIALIZATION ---
const observer = new MutationObserver((mutations) => {
  if (!isRoundingEnabled) return;
  for (let mutation of mutations) {
    for (let node of mutation.addedNodes) {
      if (node.nodeType === 1) applyAll(node);
    }
  }
});

chrome.storage.sync.get({ enabled: true, masking: false, currency: 'INR' }, (data) => {
  if (!isSiteSafeToRun()) return;
  isRoundingEnabled = data.enabled;
  isMaskingEnabled = data.masking;
  selectedCurrency = data.currency;
  if (isRoundingEnabled) {
    applyAll();
    setTimeout(() => applyAll(), 1000);
  }
  observer.observe(document.body, { childList: true, subtree: true });
});

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === "update") {
    isRoundingEnabled = request.enabled;
    isMaskingEnabled = request.masking;
    selectedCurrency = request.currency;
    isRoundingEnabled ? applyAll() : revertAll();
  }
});