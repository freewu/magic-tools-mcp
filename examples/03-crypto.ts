import assert from 'node:assert/strict';
import { callTool, print, section, withClient } from './client';

await withClient(async (client) => {
  section('AES-CBC');
  const aesKey = '1234567890123456';
  const cbcOpts = { mode: 'CBC', padding: 'Pkcs7', code: 'Base64', iv: aesKey };
  const cbc = await callTool(client, 'AESCrypto__encryptText', {
    plainText: 'hello world',
    passphrase: aesKey,
    opts: cbcOpts,
  });
  assert.equal(
    await callTool(client, 'AESCrypto__decryptText', {
      cipherText: cbc,
      passphrase: aesKey,
      opts: cbcOpts,
    }),
    'hello world',
  );
  print('cipherText', cbc);

  section('AES-GCM');
  const gcmOpts = { mode: 'GCM', code: 'Base64', iv: '123456789012' };
  const gcm = await callTool(client, 'AESCrypto__encryptText', {
    plainText: 'hello gcm',
    passphrase: aesKey,
    opts: gcmOpts,
  });
  assert.equal(
    await callTool(client, 'AESCrypto__decryptText', {
      cipherText: gcm,
      passphrase: aesKey,
      opts: gcmOpts,
    }),
    'hello gcm',
  );
  print('cipherText', gcm);

  section('DES / TripleDES');
  const desOpts = { mode: 'CBC', padding: 'Pkcs7', code: 'Base64', iv: '12345678' };
  const des = await callTool(client, 'DESCrypto__encryptText', { plainText: 'hello des', passphrase: '12345678', opts: desOpts });
  assert.equal(
    await callTool(client, 'DESCrypto__decryptText', { cipherText: des, passphrase: '12345678', opts: desOpts }),
    'hello des',
  );
  print('DES cipherText', des);
  const tdesKey = '123456789012345678901234';
  const tdes = await callTool(client, 'TripleDESCrypto__encryptText', { plainText: 'hello 3des', passphrase: tdesKey, opts: desOpts });
  assert.equal(
    await callTool(client, 'TripleDESCrypto__decryptText', { cipherText: tdes, passphrase: tdesKey, opts: desOpts }),
    'hello 3des',
  );
  print('3DES cipherText', tdes);

  section('Rabbit / RC4');
  const rabbit = await callTool(client, 'RabbitCrypto__encryptText', { plainText: 'hello rabbit', passphrase: aesKey, iv: '12345678', code: 'Base64' });
  print('Rabbit 解密', await callTool(client, 'RabbitCrypto__decryptText', { cipherText: rabbit, passphrase: aesKey, iv: '12345678', code: 'Base64' }));
  const rc4 = await callTool(client, 'RC4Crypto__encryptText', { plainText: 'hello rc4', passphrase: 'password123', code: 'HEX' });
  print('RC4 解密', await callTool(client, 'RC4Crypto__decryptText', { cipherText: rc4, passphrase: 'password123', code: 'HEX' }));

  section('PBKDF2');
  const derived = await callTool(client, 'PBKDF2Calc__pbkdf2', { value: 'password', salt: 'salt' });
  print('pbkdf2', derived);
});
