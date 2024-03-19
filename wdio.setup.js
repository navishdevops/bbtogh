import { fn } from '@wdio/browser-runner';
import { expect } from '@wdio/globals';
import $ from 'jquery';

import './spec/fixtures/fix.css';

const AJS = {
  $,
};

Object.assign(window, { $, AJS, expect, fn });
