/**
 * Copyright (c) 2025 甘智斌
 * 
 * Shadow-Time (流影时光) is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *         http://license.coscl.org.cn/MulanPSL2
 * 
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 * 
 * @fileoverview [Brief description of this file]
 * @author 甘智斌
 * @created 2025
 */

const { withAndroidManifest } = require('expo/config-plugins');

/**
 * Config plugin to enable cleartext (HTTP) traffic for Android
 * This is required for Android 9+ which blocks cleartext traffic by default
 */
const withCleartextTraffic = (config) => {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    // Find the <application> tag
    const application = androidManifest.manifest.application?.[0];
    
    if (application) {
      // Set usesCleartextTraffic to true
      if (!application.$) {
        application.$ = {};
      }
      application.$['android:usesCleartextTraffic'] = 'true';
    }
    
    return config;
  });
};

module.exports = withCleartextTraffic;

