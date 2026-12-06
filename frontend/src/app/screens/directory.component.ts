// @ts-nocheck
// GENERATED from canvas-source/project/Directory.dc.html by frontend/scripts/port-screens.py.
// Do not edit by hand: change the prototype and run the script again.
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadFonts } from './load-fonts';

@Component({
  selector: 'app-screen-directory',
  imports: [RouterLink],
  template: `
<div style="width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: #ffffff; color: #1d2b3a; font-family: 'Noto Sans Devanagari', Inter, system-ui, sans-serif; display: flex; flex-direction: column">
  <header style="background: #2d5a3d; color: #fff; padding: 14px 16px">
    <div style="font-weight: 700; font-size: 18px">साधु सूची</div>
  </header>
  <main style="flex: 1; padding: 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px">
    <input aria-label="साधु खोजें" placeholder="नाम, शहर या प्रतिनिधि से खोजें (हिंदी या English)" style="min-height: 48px; border: 1px solid #cfccc2; border-radius: 12px; padding: 10px 14px; background: #fff; font-family: inherit; font-size: 15px; box-sizing: border-box; width: 100%">
    <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
      <select aria-label="साधु या साध्वी" style="min-height: 44px; border: 1px solid #cfccc2; border-radius: 10px; background: #fff; font-family: inherit; font-size: 13px"><option>साधु</option><option>साध्वी</option></select>
      <select aria-label="शहर" style="min-height: 44px; border: 1px solid #cfccc2; border-radius: 10px; background: #fff; font-family: inherit; font-size: 13px"><option>सभी शहर</option></select>
      <select aria-label="स्थिति" style="min-height: 44px; border: 1px solid #cfccc2; border-radius: 10px; background: #fff; font-family: inherit; font-size: 13px"><option>सभी स्थिति</option></select>
    </div>
    <div style="display: grid; gap: 10px">
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/1" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s1.png" alt="आचार्य श्री समयसागर जी महाराज" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आचार्य श्री समयसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">भोपाल · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: रमेश जैन</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/23" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s23.webp" alt="आचार्य श्री प्रमुख सागर जी महाराज" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आचार्य श्री प्रमुख सागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">जाँच बाकी · ठहराव पर</div>
        </div>
        </a>
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/2" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s2.png" alt="मुनि श्री योगसागर जी महाराज" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री योगसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">नागपुर · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: अनीता जैन</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/3" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s3.png" alt="मुनि श्री नियमसागर जी महाराज" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री नियमसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">रांची · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: सुरेश कासलीवाल</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/7" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s7.png" alt="मुनि श्री गुप्तिसागर जी महाराज" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री गुप्तिसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">मैसूरु · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: अरविंद बाकलीवाल</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/11" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s11.png" alt="आर्यिका श्री गुरुमती माताजी" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री गुरुमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">देहरादून · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: राजेश दोशी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/13" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s13.png" alt="आर्यिका श्री मृदुमती माताजी" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री मृदुमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">रायपुर · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: अजय मोदी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/21" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s21.webp" alt="आर्यिका श्री परीक्षा माताजी" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री परीक्षा माताजी</div>
          <div style="font-size: 13px; color: #5f6670">हैदराबाद · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: वंदना बैद</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/22" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <img src="photos/s22.png" alt="आर्यिका श्री प्रेक्षा माताजी" style="width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex: none">
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री प्रेक्षा माताजी</div>
          <div style="font-size: 13px; color: #5f6670">हैदराबाद · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: प्रदीप गंगवाल</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/4" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">मु</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री चेतनसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">लखनऊ · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: प्रीति पाटनी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/5" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">मु</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री ओमसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">वडोदरा · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: विनोद सेठी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/8" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">मु</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री संयमसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">जोधपुर · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: मीना छाबड़ा</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/9" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">मु</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री सुधासागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">कानपुर · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: संजय पहाड़िया</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/10" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">मु</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">मुनि श्री प्रमाणसागर जी महाराज</div>
          <div style="font-size: 13px; color: #5f6670">पटना · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: कविता ठोले</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/12" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री दृढ़मती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">गुवाहाटी · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: सरिता शाह</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/14" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री ऋजुमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">अजमेर · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: नीलम झांझरी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/15" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री तपोमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">उदयपुर · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: पंकज बड़जात्या</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/16" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री सत्यमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">भीलवाड़ा · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: रेखा सिंघई</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/17" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री गुणमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">हुबली · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: दिनेश गांधी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/18" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री जिनमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">शिमला · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: शोभा हिंगड़</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/19" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री निर्णयमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">मदुरै · विहार में</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: मनोज लुहाड़िया</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
      <div class="card" style="padding: 0; align-items: stretch">
        <a routerLink="/profile/20" style="display: flex; gap: 12px; align-items: center; flex: 1; min-width: 0; padding: 12px; color: inherit">
        <div style="width: 52px; height: 52px; border-radius: 50%; background: #e4eee6; color: #2d5a3d; display: grid; place-items: center; font-weight: 700; flex: none">आ</div>
        <div style="min-width: 0">
          <div style="font-weight: 700; font-size: 15px; line-height: 1.35">आर्यिका श्री उज्ज्वलमती माताजी</div>
          <div style="font-size: 13px; color: #5f6670">वाराणसी · ठहराव पर</div>
          <div style="font-size: 13px; color: #5f6670">प्रतिनिधि: आशा सोनी</div>
        </div>
        </a>
        
        <a href="https://www.google.com/maps/search/?api=1&amp;query=DJCHC+Sarovar+Jinalaya+Digambar+Jain+Mandir+Madeenaguda+Hyderabad" target="_blank" rel="noopener" target="_blank" rel="noopener" aria-label="DJCHC मंदिर का नक्शा खोलें" style="flex: none; align-self: flex-start; padding: 12px 14px 0 4px; color: #2d5a3d; line-height: 0"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0c0 5.3-7 11.5-7 11.5z"/><circle cx="12" cy="9.5" r="2.5"/></svg></a>
      </div>
    </div>
  </main>
  <nav style="position: relative; display: grid; grid-template-columns: repeat(5, 1fr); background: #fff; border-top: 1px solid #e3e1da; padding-bottom: 8px">
    <a class="tab" routerLink="/home"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg></span>होम</a>
    <a class="tab on" routerLink="/directory"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.6.1 4.5 1.9 5 4.5"/></svg></span>साधु</a>
    <a class="tab" routerLink="/request"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></span>अनुरोध</a>
    <a class="tab" routerLink="/join"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="4"/><path d="M2.5 20c.6-3.6 3.6-6 7.5-6s6.9 2.4 7.5 6"/><path d="M19 8v6M16 11h6"/></svg></span>जुड़ें</a>
  <button (click)="vm().toggleMenu($event)" aria-label="प्रोफ़ाइल मेनू" class="tab" style="background: none; border: none; font-family: inherit; cursor: pointer; width: 100%"><span style="display: block; line-height: 0; margin-bottom: 2px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg></span>प्रोफ़ाइल</button><div style="{{ vm().menuStyle }}"><a routerLink="/my-requests" style="display: block; padding: 12px 16px; font-size: 15px; font-weight: 600; color: #1d2b3a">मेरे अनुरोध</a></div>
  </nav>
</div>
`,
  styles: [`
body { margin: 0; }
    a { color: inherit; text-decoration: none; }
    .card { display: flex; gap: 12px; align-items: center; background: #fff; border: 1px solid #e3e1da; border-radius: 14px; padding: 12px; color: #1d2b3a; }
    .tab { text-align: center; padding: 12px 0 4px; font-size: 13px; font-weight: 600; color: #5f6670; }
    .tab.on { color: #2d5a3d; }
`],
})
export class ScreenDirectory {
  // Screen state, same as the prototype's setState / this.state
  private readonly _state = signal<any>({});
  get state(): any { return this._state(); }
  setState(patch: any): void { this._state.update((s) => ({ ...s, ...patch })); }

  // Prototype logic: returns the values and handlers the template uses
  renderVals(): any {
    const menuOpen = !!(this.state && this.state.menu);
    return {
      menuStyle: menuOpen ? "position: absolute; bottom: 100%; right: 8px; margin-bottom: 8px; background: #fff; border: 1px solid #e3e1da; border-radius: 12px; box-shadow: 0 6px 18px rgba(0,0,0,0.12); min-width: 170px; overflow: hidden; z-index: 5" : "display: none",
      toggleMenu: () => this.setState({ menu: !menuOpen }),
    };
    }

  // Fonts this screen uses in the prototype (its own @import list)
  readonly fontUrls: string[] = ["https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"];
  constructor() { loadFonts(this.fontUrls); }

  readonly vm = computed(() => this.renderVals());
}
