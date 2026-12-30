// The Writer's Thesaurus website functionality

    let currentWord = '';
    let selectedEmotion = '';

// Track monthly unique visitors
(function trackUniqueVisitor() {
    const visitorKey = 'writersThesaurusVisitorId';

    // Get existing visitor ID or generate a new one
    let visitorId = localStorage.getItem(visitorKey);

    if (!visitorId) {
        visitorId = crypto.randomUUID();
        localStorage.setItem(visitorKey, visitorId);
    }

    // Send visitor information to Google Sheets
    fetch('https://script.google.com/macros/s/AKfycbxx7baRnPYZU5MCmVE_7PpG95pUNAgD6dprAD2gDMnOrh6MuGeoVkO-tdUZS6u9ETrU/exec', {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'text/plain'
        },
        body: JSON.stringify({
            type: 'visitor',
            visitorId: visitorId
        })
    }).catch(error => {
        console.error('Visitor tracking error:', error);
    });
})();

    // Recently searched words
function saveRecentSearch(word) {
    let recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');

    recentSearches = recentSearches.filter(item => item !== word);
    recentSearches.unshift(word);
    recentSearches = recentSearches.slice(0, 5);

    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    displayRecentSearches();
}

// Search functionality
function performSearch(addToHistory = true) {
    const searchInput = document.getElementById('search-input');
    const word = searchInput.value.trim().toLowerCase();

    if (!word) return;

    searchInput.blur();

    currentWord = word;
    const inDatabase = writerDatabase.hasOwnProperty(word);


    // Send search data to Google Sheets
    fetch('https://script.google.com/macros/s/AKfycbxx7baRnPYZU5MCmVE_7PpG95pUNAgD6dprAD2gDMnOrh6MuGeoVkO-tdUZS6u9ETrU/exec', {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'text/plain'
        },
        body: JSON.stringify({
            type: 'search',
            word: word,
            inDatabase: inDatabase
        })
    }).catch(error => {
        console.error('Search tracking error:', error);
    });


    // Log search event
    displayResults(word, selectedEmotion);
    document.getElementById('autocomplete-suggestions').style.display = 'none';

    // Add to browser history
    if (addToHistory) {
        const url = new URLSearchParams(window.location.search);
        url.set('word', word);

        if (selectedEmotion) {
            url.set('emotion', selectedEmotion);
        } else {
            url.delete('emotion');
        }

        window.history.pushState(
            { word: word, emotion: selectedEmotion },
            '',
            '?' + url.toString()
        );
    }
}

    // Display search results
    function displayResults(word, emotion) {
      const resultsContainer = document.getElementById('results-container');
      const instructionalText = document.querySelector('.max-w-6xl.mx-auto.text-center.py-8');
      
      // Hide instructional text when displaying results
      if (instructionalText) {
        instructionalText.style.display = 'none';
      }
      
      if (!writerDatabase[word]) {
        resultsContainer.innerHTML = `
          <div class="text-center py-8">
            <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
            <p style="color: #1a202c; font-size: 1.25rem; font-family: Georgia, serif;">
              Sorry, "${word}" is not in the database yet.
            </p>
            <p style="color: #1a202c; font-size: 1rem; font-family: Georgia, serif; opacity: 0.7; margin-top: 0.5rem;">
              Try words like "walk", "say", "look", or "happy"
            </p>
          </div>
        `;
        return;
      }

      const wordData = writerDatabase[word];
      let html = `<div class="space-y-6">`;

      const emotionsToShow = emotion ? [emotion] : Object.keys(wordData);

      emotionsToShow.forEach(emo => {
        if (wordData[emo]) {
          const emoIcon = getEmotionIcon(emo);
          html += `
            <div>
              <h3 style="font-size: 1.15rem; font-weight: bold; color: #726FCE; font-family: Georgia, serif; margin-bottom: 1rem;">
                ${emoIcon} ${emo.charAt(0).toUpperCase() + emo.slice(1)}
              </h3>
              <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 2.5rem;">
                ${wordData[emo].map(syn => `
                  <div class="synonym-word px-3 py-2 rounded-lg" data-word="${syn}" style="background: #ffffff; color: #1a202c; font-family: Georgia, serif; font-weight: normal; font-size: 1.125rem; border: 1px solid #e5e1ff; width: fit-content;">
                    ${syn}
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        }
      });

      html += `</div>`;
      resultsContainer.innerHTML = html;
      
      // Add click handlers to synonym words
      document.querySelectorAll('.synonym-word').forEach(wordElement => {
        wordElement.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          const clickedWord = this.dataset.word.toLowerCase();
          
          // Update search input
          document.getElementById('search-input').value = clickedWord;
          
          // Scroll to top smoothly
          window.scrollTo({ top: 0, behavior: 'smooth' });
          
          // Perform search for clicked word
          currentWord = clickedWord;
          const inDatabase = writerDatabase.hasOwnProperty(clickedWord);
          
          // Log search event for clicked word
          // Display results
          displayResults(clickedWord, selectedEmotion);
          
          // Add to browser history
          const url = new URLSearchParams(window.location.search);
          url.set('word', clickedWord);
          if (selectedEmotion) {
            url.set('emotion', selectedEmotion);
          } else {
            url.delete('emotion');
          }
          window.history.pushState({ word: clickedWord, emotion: selectedEmotion }, '', '?' + url.toString());
        });
      });
    }

    function getEmotionIcon(emotion) {
      const icons = {
        'neutral': '😐', 'happy': '😊', 'excited': '🤩', 'sad': '😢', 'angry': '😠', 'afraid': '😨',
        'nervous': '😰', 'curious': '🤔', 'romantic': '💕', 'confident': '💪', 'hopeful': '🌟',
        'amused': '😄', 'surprised': '😲', 'tired': '😴', 'lonely': '😔', 'disappointed': '😞',
        'guilty': '😣', 'frustrated': '😤', 'embarrassed': '😳', 'worried': '😟', 'thoughtful': '🤔',
        'determined': '💪', 'kind': '🥰', 'impressed': '😲', 'quick': '⚡', 'desperate': '😰',
        'hostile': '😠', 'playful': '😄', 'overwhelmed': '😵', 'urgent': '⚡', 'graceful': '🦢',
        'affectionate': '🥰', 'dismissive': '🙄', 'uncomfortable': '😣', 'emotional': '😔',
        'passionate': '🔥', 'satisfied': '😌', 'relaxed': '😌', 'intelligent': '🤓',
        'disgusted': '🤢', 'melancholy': '😔', 'proud': '😌', 'lost': '😕'
      };
      return icons[emotion] || '😐';
    }

    // Autocomplete functionality
    const searchInput = document.getElementById('search-input');
    const suggestionsDiv = document.getElementById('autocomplete-suggestions');

    searchInput.addEventListener('input', function() {
      const value = this.value.toLowerCase().trim();
      
      if (!value) {
        suggestionsDiv.style.display = 'none';
        return;
      }

      const matches = Object.keys(writerDatabase).filter(word => 
        word.toLowerCase().startsWith(value)
      ).slice(0, 8);

      if (matches.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
      }

      suggestionsDiv.innerHTML = matches.map(word => `
        <div class="autocomplete-item" style="background: #ffffff; color: #1a202c; font-family: Georgia, serif;" data-word="${word}">
          ${word}
        </div>
      `).join('');
      
      suggestionsDiv.style.display = 'block';

      // Add hover effect and click handlers
      document.querySelectorAll('.autocomplete-item').forEach(item => {
        item.addEventListener('mouseenter', function() {
          this.style.background = '#f7f5ff';
        });
        item.addEventListener('mouseleave', function() {
          this.style.background = '#ffffff';
        });
        item.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          searchInput.value = this.dataset.word;
          performSearch();
        });
      });
    });

    // Close autocomplete when clicking outside
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.autocomplete-container')) {
        suggestionsDiv.style.display = 'none';
      }
    });

    // Search button and Enter key
    document.getElementById('search-button').addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      performSearch();
    });
    
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        performSearch();
      }
    });

    // Emotion filter functionality
    document.querySelectorAll('.emotion-chip').forEach(chip => {
      chip.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const emotion = this.dataset.emotion;
        
        // Toggle selection
        document.querySelectorAll('.emotion-chip').forEach(c => {
          c.style.background = '#ffffff';
          c.style.color = '#1a202c';
          c.style.fontWeight = 'normal';
        });

        if (selectedEmotion === emotion) {
          selectedEmotion = '';
        } else {
          selectedEmotion = emotion;
          this.style.background = '#726FCE';
          this.style.color = '#ffffff';
          this.style.fontWeight = 'bold';
        }

        if (currentWord) {
          displayResults(currentWord, selectedEmotion);
        }
      });
    });
    // Handle browser back/forward buttons
    window.addEventListener('popstate', function(event) {
      if (event.state && event.state.word) {
        // Restore the word and emotion from history
        const word = event.state.word;
        const emotion = event.state.emotion || '';
        
        // Update UI
        document.getElementById('search-input').value = word;
        selectedEmotion = emotion;
        
        // Update emotion filter UI
        document.querySelectorAll('.emotion-chip').forEach(c => {
          c.style.background = '#ffffff';
          c.style.color = '#1a202c';
          c.style.fontWeight = 'normal';
        });
        
        if (emotion) {
          const emotionChip = document.querySelector(`.emotion-chip[data-emotion="${emotion}"]`);
          if (emotionChip) {
            emotionChip.style.background = '#726FCE';
            emotionChip.style.color = '#ffffff';
            emotionChip.style.fontWeight = 'bold';
          }
        }
        
        // Display results without adding to history
        currentWord = word;
        displayResults(word, emotion);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // Back to homepage - clear everything
        document.getElementById('search-input').value = '';
        currentWord = '';
        selectedEmotion = '';
        
        // Clear emotion filters
        document.querySelectorAll('.emotion-chip').forEach(c => {
          c.style.background = '#ffffff';
          c.style.color = '#1a202c';
          c.style.fontWeight = 'normal';
        });
        
        // Clear results and show instructional text
        document.getElementById('results-container').innerHTML = '';
        const instructionalText = document.querySelector('.max-w-6xl.mx-auto.text-center.py-8');
        if (instructionalText) {
          instructionalText.style.display = 'block';
        }
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    
    // Check for word in URL on page load
    window.addEventListener('load', function() {
      const urlParams = new URLSearchParams(window.location.search);
      const wordFromUrl = urlParams.get('word');
      const emotionFromUrl = urlParams.get('emotion');
      
      if (wordFromUrl) {
        document.getElementById('search-input').value = wordFromUrl;
        if (emotionFromUrl) {
          selectedEmotion = emotionFromUrl;
          const emotionChip = document.querySelector(`.emotion-chip[data-emotion="${emotionFromUrl}"]`);
          if (emotionChip) {
            emotionChip.style.background = '#726FCE';
            emotionChip.style.color = '#ffffff';
            emotionChip.style.fontWeight = 'bold';
          }
        }
        performSearch(false); // Don't add to history on initial load
      }
    });

// Track book advertisement clicks
document.getElementById('book-feature-link')?.addEventListener('click', function() {
    fetch('https://script.google.com/macros/s/AKfycbxx7baRnPYZU5MCmVE_7PpG95pUNAgD6dprAD2gDMnOrh6MuGeoVkO-tdUZS6u9ETrU/exec', {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'text/plain'
        },
        body: JSON.stringify({
            type: 'ad_click'
        })
    }).catch(error => {
        console.error('Ad tracking error:', error);
    });
});
