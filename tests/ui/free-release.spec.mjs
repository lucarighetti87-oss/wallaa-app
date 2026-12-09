import {test,expect} from '@playwright/test';
for(const basic of [true,false]) {
 test(`free release settings do not advertise subscriptions (${basic?'basic':'previously enabled account'})`,async({page})=>{
  const requests=[];page.on('request',request=>{if(request.url().includes('/billing/'))requests.push(request.url());});
  await page.goto(`/tests/ui/index.html?screen=settings&language=en${basic?'&basic':''}`);
  await expect(page.locator('.v401-settings-screen')).toBeVisible();
  await expect(page.getByText('Wallaa Pro',{exact:true})).toHaveCount(0);
  await expect(page.locator('.apple-pro-purchase')).toHaveCount(0);
  await expect(page.getByText(/once setup is complete|subscription|restore purchases/i)).toHaveCount(0);
  await expect(page.getByText('Health Check',{exact:true})).toHaveCount(basic?0:1);
  expect(requests).toEqual([]);
 });
}
test('free release Home does not advertise an upgrade',async({page})=>{
 await page.goto('/tests/ui/index.html?screen=home&language=en');
 await expect(page.locator('.w454-pro-chip')).toHaveCount(0);
 await expect(page.getByText(/SOS Pro/)).toHaveCount(0);
});
test('help explains Guardian Pro as a role without advertising subscriptions',async({page})=>{
 await page.goto('/tests/ui/index.html?screen=help&language=en');
 await expect(page.getByText('Guardian Pro',{exact:true})).toBeVisible();
 await expect(page.getByText(/Wallaa Pro|subscription|abbonamento/)).toHaveCount(0);
});
