var STORAGE_BG  = 'bg_color';
var STORAGE_SEC = 'sec_interval';
var STORAGE_BAT = 'bat_threshold';
var STORAGE_CHG = 'charge_smooth';

Pebble.addEventListener('showConfiguration', function () {
  var curBg  = localStorage.getItem(STORAGE_BG)  || '0';
  var curSec = localStorage.getItem(STORAGE_SEC) || '2';
  // Defaults match the watch: Ticking, Below 5%.
  var curBat = localStorage.getItem(STORAGE_BAT) || '0';
  var curChg = localStorage.getItem(STORAGE_CHG) || '0';

  var watchInfo = Pebble.getActiveWatchInfo();
  var isColor = ['basalt', 'chalk', 'emery', 'gabbro'].indexOf(watchInfo.platform) !== -1;
  var bgOptions = isColor ? [
    { value: '0', label: 'White'         },
    { value: '1', label: 'Light Gray'    },
    { value: '2', label: 'Pastel Yellow' }
  ] : [
    { value: '0', label: 'Default'       },
    { value: '1', label: 'Light'         },
    { value: '2', label: 'Warm'          }
  ];

  var secOptions = [
    { value: '0', label: 'Smooth (100ms)'      },
    { value: '1', label: 'Half-second (500ms)' },
    { value: '2', label: 'Ticking (1s)'        },
    { value: '3', label: 'Auto (smooth when you look)' }
  ];

  var batOptions = [
    { value: '0', label: 'Below 5%'  },
    { value: '1', label: 'Below 10%' },
    { value: '2', label: 'Below 25%' },
    { value: '3', label: 'Off'        }
  ];

  var chgOptions = [
    { value: '0', label: 'Off' },
    { value: '1', label: 'On'  }
  ];

  function buildSelect(id, options, current) {
    return '<select id="' + id + '">' +
      options.map(function (o) {
        return '<option value="' + o.value + '"' +
          (o.value === current ? ' selected' : '') +
          '>' + o.label + '</option>';
      }).join('') +
    '</select>';
  }

  var html = [
    '<!DOCTYPE html><html>',
    '<head><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<style>',
    '  body   { font-family: sans-serif; padding: 24px; background: #f5f5f5; }',
    '  h2     { margin-bottom: 16px; }',
    '  label  { display: block; margin: 16px 0 4px; font-size: 14px; color: #555; }',
    '  select { width: 100%; padding: 10px; font-size: 16px; }',
    '  button { width: 100%; margin-top: 24px; padding: 12px; font-size: 16px;',
    '           background: #333; color: #fff; border: none; border-radius: 4px; }',
    '</style></head>',
    '<body>',
    '<h2>Drift</h2>',
    '<label>Background Color</label>',
    buildSelect('bg', bgOptions, curBg),
    '<label>Seconds Hand</label>',
    buildSelect('sec', secOptions, curSec),
    '<label>Smooth While Charging</label>',
    buildSelect('chg', chgOptions, curChg),
    '<label>Battery Alert</label>',
    buildSelect('bat', batOptions, curBat),
    '<button onclick="save()">Save</button>',
    '<script>',
    'function save() {',
    '  var bg  = document.getElementById("bg").value;',
    '  var sec = document.getElementById("sec").value;',
    '  var bat = document.getElementById("bat").value;',
    '  var chg = document.getElementById("chg").value;',
    '  location.href = "pebblejs://close#" + encodeURIComponent(JSON.stringify({',
    '    BG_COLOR:      parseInt(bg,  10),',
    '    SEC_INTERVAL:  parseInt(sec, 10),',
    '    BAT_THRESHOLD: parseInt(bat, 10),',
    '    CHARGE_SMOOTH: parseInt(chg, 10)',
    '  }));',
    '}',
    '</script>',
    '</body></html>'
  ].join('');

  Pebble.openURL('data:text/html,' + encodeURIComponent(html));
});

Pebble.addEventListener('webviewclosed', function (e) {
  if (!e.response) return;

  var config;
  try {
    config = JSON.parse(decodeURIComponent(e.response));
  } catch (err) {
    return;
  }

  if (!config || typeof config !== 'object') return;

  // Fall back to the defaults for any missing or malformed value.
  function num(v, fallback) {
    var n = parseInt(v, 10);
    return isNaN(n) ? fallback : n;
  }
  var msg = {
    BG_COLOR:      num(config.BG_COLOR,      0),
    SEC_INTERVAL:  num(config.SEC_INTERVAL,  2),
    BAT_THRESHOLD: num(config.BAT_THRESHOLD, 0),
    CHARGE_SMOOTH: num(config.CHARGE_SMOOTH, 0)
  };

  localStorage.setItem(STORAGE_BG,  String(msg.BG_COLOR));
  localStorage.setItem(STORAGE_SEC, String(msg.SEC_INTERVAL));
  localStorage.setItem(STORAGE_BAT, String(msg.BAT_THRESHOLD));
  localStorage.setItem(STORAGE_CHG, String(msg.CHARGE_SMOOTH));

  Pebble.sendAppMessage(
    msg,
    function () { console.log('config sent'); },
    function () { console.log('sendAppMessage failed'); }
  );
});
