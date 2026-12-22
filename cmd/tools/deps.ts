import config from '../../set.ts';
import { translate } from '@vitalets/google-translate-api';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { WA_CONF } from '../../database/wa_conf.ts';
import { TempMail } from 'tempmail.lol';
import { spawn } from 'child_process';
import AdmZip from 'adm-zip';
import os from 'os';
import pkg from '../../package.json' with { type: 'json' };
import { buildForwardContextInfo } from '../../lib/forward-context.ts';

const prefixe = config.PREFIXE;
const contextInfo = buildForwardContextInfo();

function stylize(text: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const digits = '0123456789';
  return text
    .split('')
    .map((char) => {
      const index = alphabet.indexOf(char);
      if (index !== -1) return digits[index];
      return char;
    })
    .join('');
}

export {
  config,
  translate,
  prefixe,
  axios,
  fs,
  path,
  os,
  WA_CONF,
  TempMail,
  spawn,
  AdmZip,
  pkg,
  stylize,
  contextInfo,
};
