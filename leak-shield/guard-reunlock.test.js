const { webkit, devices } = require('playwright');

(async()=>{
  const browser=await webkit.launch({headless:true});
  const context=await browser.newContext({...devices['iPhone 13']});
  const page=await context.newPage();
  const errors=[];
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.LEAK_SHIELD_URL||'http://127.0.0.1:4175/leak-shield/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{if('serviceWorker'in navigator){const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister()}if('caches'in window){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}});
  await page.evaluate(()=>localStorage.removeItem('cryptolab_personal_guard_v1'));
  await page.reload({waitUntil:'networkidle'});
  await page.locator('#t4').tap();
  await page.locator('#guardPass').fill('dummy-personal-passcode');
  await page.locator('#guardUnlock').tap();
  await page.locator('#guardName').fill('Dummy Name');
  await page.locator('#guardPhone').fill('000-0000-0000');
  await page.locator('#guardSave').tap();
  const saved=await page.locator('#guardList').textContent();
  await page.locator('#guardLock').tap();
  const locked=await page.evaluate(()=>({
    lockedHidden:document.getElementById('guardLocked')?.hidden,
    openHidden:document.getElementById('guardOpen')?.hidden
  }));
  await page.locator('#guardPass').fill('dummy-personal-passcode');
  const functionType=await page.evaluate(()=>typeof unlockPersonalGuard);
  await page.evaluate(()=>document.getElementById('guardUnlock')?.click());
  await page.waitForTimeout(3000);
  const reopenMsg=await page.locator('#guardMsg').textContent();
  const reopened=await page.evaluate(()=>({
    lockedHidden:document.getElementById('guardLocked')?.hidden,
    openHidden:document.getElementById('guardOpen')?.hidden,
    list:document.getElementById('guardList')?.textContent
  }));
  await page.locator('#guardLock').tap();
  await page.locator('#guardPass').fill('wrong-dummy-passcode');
  await page.evaluate(()=>document.getElementById('guardUnlock')?.click());
  await page.waitForTimeout(3000);
  const wrongMsg=await page.locator('#guardMsg').textContent();
  console.log(JSON.stringify({errors,saved,locked, functionType, reopened,
  reopenMsg,wrongMsg},null,2));
  await browser.close();
})();
