import axios from 'axios';
import { delay } from '@whiskeysockets/baileys';
import config from '../../set.ts';
import fs from 'fs';

const activeGames: Record<string, any> = {};

export { axios, delay, config, fs, activeGames };
