import assert from 'node:assert/strict';
import { callTool, print, section, withClient } from './client';

await withClient(async (client) => {
  section('IpSubnetCalc');
  const subnet = JSON.parse(await callTool(client, 'IpSubnetCalc__calcSubnet', { input: '192.168.1.10', mask: '24' }));
  assert.equal(subnet.network, '192.168.1.0');
  print('calcSubnet', subnet);
  print('formatSubnetText', await callTool(client, 'IpSubnetCalc__formatSubnetText', { r: subnet }));

  section('CiscoType7');
  const encrypted = await callTool(client, 'CiscoType7__encryptType7', { plain: 'hello', salt: 7 });
  const decrypted = await callTool(client, 'CiscoType7__decryptType7', { type7: encrypted });
  assert.equal(decrypted, 'hello');
  print('往返', `${encrypted} -> ${decrypted}`);

  section('RomanNumeral');
  print('arabicToRoman', JSON.parse(await callTool(client, 'RomanNumeral__arabicToRoman', { input: '1994' })));

  section('LineCount');
  print('calcLineCount', await callTool(client, 'LineCount__calcLineCount', { value: 'one\ntwo\nthree' }));

  section('IpSort');
  print('sortIpList', JSON.parse(await callTool(client, 'IpSort__sortIpList', {
    text: '10.0.0.2\n192.168.1.1\n10.0.0.1',
  })));
});
