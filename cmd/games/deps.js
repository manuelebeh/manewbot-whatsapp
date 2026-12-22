import axios from 'axios';
import { delay } from '@whiskeysockets/baileys';
import config from '../../set.js';
import fs from 'fs';

const activeGames = {};

export { axios, delay, config, fs, activeGames };
