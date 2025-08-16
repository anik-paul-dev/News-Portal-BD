  const { data: popupAds } = useQuery(
    'dashboard-popup-ads',
    () => adAPI.getAds({ type: 'popup', status: 'active', limit: 1 }),
    {
      onSuccess: (data) => {
        console.log('Dashboard popup ads:', data);
        // Show popup ad if available
        if (data?.data?.ads?.length > 0) {
          const ad = data.data.ads[0];
          // Track impression for popup
          trackAdImpression(ad._id);
          
          // Create centered popup
          const width = 600;
          const height = 500;
          const left = (window.innerWidth - width) / 2;
          const top = (window.innerHeight - height) / 2;
          
          const popup = window.open('', '_blank', `width=${width},height=${height},left=${left},top=${top}`);
          if (popup) {
            popup.document.write(`
              <html>
                <head>
                  <title>Advertisement</title>
                  <style>
                    body { margin: 0; padding: 20px; font-family: Arial, sans-serif; text-align: center; }
                    .popup-container { max-width: 100%; margin: 0 auto; }
                    img { max-width: 100%; height: auto; max-height: 400px; }
                    .close-btn { margin-top: 20px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
                  </style>
                </head>
                <body>
                  <div class="popup-container">
                    ${ad.images && ad.images.length > 0 ? 
                      `<img src="${ad.images[0].url}" alt="${ad.title}">` : 
                      `<h2>${ad.title}</h2>`
                    }
                    <p>${ad.description}</p>
                    <button class="close-btn" onclick="window.close()">Close</button>
                  </div>
                </body>
              </html>
            `);
            
            // Track click when popup is closed
            popup.onbeforeunload = () => {
              trackAdClick(ad._id);
            };
          }
        }
      },
      onError: (error) => {
        console.error('Failed to load dashboard popup ads:', error);
      }
    }
  );