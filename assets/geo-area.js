/* 現在地から地区相場を表示する。
   - ボタンを押したときだけ位置情報を取得する（自動取得しない）
   - 座標→地区名の変換は国土地理院 逆ジオコーダAPI（キー不要）
   - 拒否・失敗時は位置を推測しない（デフォルト地域は一切出さない）
   - メイン11エリア内: 地区相場カード＋「対応エリアです」表示
   - メイン11エリア外: 兵庫・大阪・京都中心・関西の他地域も相談可の案内＋AI査定への導線 */
(function () {
  'use strict';

  var MUNI = {
    '28217': { city: '川西市', key: 'kawanishi' },
    '28301': { city: '猪名川町', key: 'inagawa' },
    '28214': { city: '宝塚市', key: 'takarazuka' },
    '28207': { city: '伊丹市', key: 'itami' },
    '28202': { city: '尼崎市', key: 'amagasaki' },
    '28204': { city: '西宮市', key: 'nishinomiya' },
    '27215': { city: '寝屋川市', key: 'neyagawa' },
    '27204': { city: '池田市', key: 'ikeda' }
  };
  // 政令市は区ごとに市区町村コードが振られるため先頭3桁で判定
  var WARD3 = {
    '281': { city: '神戸市', key: 'kobe' },
    '271': { city: '大阪市', key: 'osaka' },
    '261': { city: '京都市', key: 'kyoto' }
  };
  var KANSAI2 = { '24': 1, '25': 1, '26': 1, '27': 1, '28': 1, '29': 1, '30': 1 };

  function resolveCity(muniCd) {
    if (!muniCd) return null;
    if (MUNI[muniCd]) return MUNI[muniCd];
    var w = WARD3[String(muniCd).slice(0, 3)];
    return w || null;
  }

  // 「昆陽三丁目」→「昆陽」、「東難波町二丁目」→「東難波町」
  function normTown(s) {
    return String(s || '')
      .replace(/\s+/g, '')
      .replace(/^大字/, '')
      .replace(/^字/, '')
      .replace(/[0-9０-９一二三四五六七八九十百]+丁目$/, '')
      .replace(/丁目$/, '');
  }

  // データ側の地区名（政令市は「中央区 高麗橋」形式）から町名部分を取り出す
  function townPart(districtName) {
    var parts = String(districtName || '').split(/\s+/);
    return normTown(parts[parts.length - 1]);
  }

  function findDistrict(districts, town) {
    var t = normTown(town);
    if (!t) return null;
    for (var i = 0; i < districts.length; i++) {
      if (townPart(districts[i].name) === t) return districts[i];
    }
    for (var j = 0; j < districts.length; j++) {
      var d = townPart(districts[j].name);
      if (d && (d.indexOf(t) === 0 || t.indexOf(d) === 0)) return districts[j];
    }
    return null;
  }

  function fmt(n) {
    return Math.round(Number(n)).toLocaleString('ja-JP');
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function statsHtml(d) {
    return '<div class="geo-stats">' +
      '<div>中央値<b>' + fmt(d.median) + ' 円/㎡</b></div>' +
      '<div>坪単価<b>' + fmt(d.tsubo) + ' 円/坪</b></div>' +
      '<div>取引件数<b>' + d.n + ' 件</b></div>' +
      '<div>価格レンジ（25%〜75%）<b>' + fmt(d.q25) + '〜' + fmt(d.q75) + ' 円/㎡</b></div>' +
      '</div>';
  }

  function linksHtml(cityKey, cityName) {
    return '<div class="geo-links">' +
      '<a href="/area/' + cityKey + '/">' + esc(cityName) + 'の地区別相場を見る</a>' +
      '<a class="geo-cta" href="/form/">この地区でAI査定する</a>' +
      '</div>';
  }

  function init(box) {
    var btn = box.querySelector('[data-geo-btn]');
    var result = box.querySelector('[data-geo-result]');
    if (!btn || !result) return;

    result.setAttribute('role', 'status');
    result.setAttribute('aria-live', 'polite');
    result.setAttribute('aria-atomic', 'true');
    function show(html) {
      result.innerHTML = html;
      result.hidden = false;
    }
    function trackGeo(result) {
      // 結果の区分だけ送る。座標・市区町村名は送らない
      if (typeof gtag === 'function') gtag('event', 'geo_locate', { page: location.pathname, result: result });
      if (typeof window.clarity === 'function') window.clarity('event', 'geo-' + result);
    }
    function fail() {
      trackGeo('fail');
      // 位置は推測しない。手動選択への案内だけを出す
      show('<p class="geo-msg">位置情報を取得できませんでした。お手数ですが、下のエリア一覧・地区検索からお住まいの地区をお選びください。</p>');
      btn.disabled = false;
      btn.textContent = '現在地の相場を見る';
    }

    btn.addEventListener('click', function () {
      trackGeo('click');
      if (!('geolocation' in navigator)) { fail(); return; }
      btn.disabled = true;
      btn.textContent = '位置情報を取得中…';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var lat = pos.coords.latitude, lon = pos.coords.longitude;
        // 応答が止まるとボタンが無効のまま戻らないため、10秒で打ち切って失敗案内へ
        var controller = ('AbortController' in window) ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;
        var fetchOpt = controller ? { signal: controller.signal } : undefined;
        fetch('https://mreversegeocoder.gsi.go.jp/reverse-geocoder/LonLatToAddress?lat=' +
          encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lon), fetchOpt)
          .then(function (r) { if (!r.ok) throw new Error('geocoder: HTTP ' + r.status); return r.json(); })
          .then(function (geo) {
            var res = (geo && geo.results) || {};
            var info = resolveCity(res.muniCd);
            if (!info) {
              trackGeo('out_of_area');
              var kansai = KANSAI2[String(res.muniCd || '').slice(0, 2)];
              show('<p class="geo-msg">' +
                (kansai
                  ? '現在地はメイン11エリアの外でした。対応は兵庫・大阪・京都を中心に、関西の他地域の物件もまずはご相談ください。地区相場データがない地域のため、AI査定で個別に価格をお調べできます。'
                  : '現在地はメイン11エリアの外でした。対応は兵庫・大阪・京都を中心に、関西の他地域の物件もまずはご相談ください。') +
                '</p><div class="geo-links"><a class="geo-cta" href="/form/">AI査定・ご相談はこちら</a><a href="/area/">エリア一覧を見る</a></div>');
              btn.disabled = false;
              btn.textContent = '現在地の相場を見る';
              return;
            }
            return fetch('/assets/data/district/' + encodeURIComponent(info.key) + '.json', fetchOpt)
              .then(function (r) { if (!r.ok) throw new Error('district: HTTP ' + r.status); return r.json(); })
              .then(function (cityData) {
                var districts = (cityData && cityData.districts) || [];
                // 京都市は地区データが学区単位のため地区照合をしない
                var d = info.key === 'kyoto' ? null : findDistrict(districts, res.lv01Nm);
                if (d) {
                  trackGeo('hit');
                  show('<span class="geo-badge">対応エリアです ◎</span>' +
                    '<p class="geo-place">' + esc(info.city) + ' ' + esc(d.name) + ' の相場</p>' +
                    statsHtml(d) + linksHtml(info.key, info.city));
                } else {
                  trackGeo('city_only');
                  var top = districts.slice().sort(function (a, b) { return b.median - a.median; }).slice(0, 3);
                  var lis = top.map(function (x) {
                    return '<li>' + esc(x.name) + '：中央値 ' + fmt(x.median) + ' 円/㎡（' + x.n + '件）</li>';
                  }).join('');
                  show('<span class="geo-badge">対応エリアです ◎</span>' +
                    '<p class="geo-place">' + esc(info.city) + ' は対応エリアです</p>' +
                    '<p class="geo-msg">現在地の地区のデータは見つかりませんでした。' + esc(info.city) + 'の坪単価 上位地区はこちらです。</p>' +
                    (lis ? '<ul class="geo-top3">' + lis + '</ul>' : '') +
                    linksHtml(info.key, info.city));
                }
                btn.disabled = false;
                btn.textContent = '現在地の相場を見る';
              });
          })
          .catch(fail)
          .then(function () { if (timer) clearTimeout(timer); });
      }, fail, { timeout: 10000, maximumAge: 600000 });
    });
  }

  document.querySelectorAll('[data-geo-area]').forEach(init);
})();
