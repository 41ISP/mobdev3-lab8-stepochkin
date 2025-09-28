function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function formatTotalDuration(totalSeconds) {
    let seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    
    if (hours > 0) {
        return `${hours} ч ${minutes} м`;
    } else {
        return `${minutes} м`;
    }
}

async function fetchData() {
    try {
        const data = await fetch('https://kitek.ktkv.dev/songs.json');
        const json = await data.json();
        displaySongs(json);
        updateStats(json);
        //debug
        /*console.log('Полученные данные:', json);
        console.log('Количество треков:', json.length);
        if (json.length > 0) {
            console.log('Первый трек:', json[0]);
            console.log('Ключи первого трека:', Object.keys(json[0]));
        }*/   
    } catch (error) {
        console.error('Ошибка при загрузке песен:', error);
        displayError('Не удалось загрузить плейлист. Попробуйте позже.');
    }
}


function extractSongFields(song) {
    const track = song.track || song; 

    const title =
        track.title ||
        track.name ||
        track.track_name ||
        track.song_title ||
        'Без названия';

    let artistsValue =
        track.artists ||
        track.artist ||
        track.artist_name ||
        track.performer ||
        track.performers ||
        (track.album && track.album.artists) ||
        [];

    let artistsText = 'Неизвестный исполнитель';
    if (typeof artistsValue === 'string') {
        artistsText = artistsValue;
    } else if (Array.isArray(artistsValue)) {
        if (artistsValue.length > 0) {
            if (typeof artistsValue[0] === 'string') {
                artistsText = artistsValue.join(', ');
            } else if (artistsValue[0] && typeof artistsValue[0] === 'object') {
                artistsText = artistsValue
                    .map((a) => a && (a.name || a.title || a.nickname))
                    .filter(Boolean)
                    .join(', ') || 'Неизвестный исполнитель';
            }
        }
    }

    const albumName =
        (track.album && (track.album.name || track.album.title)) ||
        track.album_name ||
        track.record ||
        'Неизвестный альбом';

    let image =
        track.album_art ||
        track.album_cover ||
        track.cover ||
        track.image ||
        track.artwork ||
        undefined;
    const imagesArray =
        (track.album && (track.album.images || track.album.covers)) ||
        (song.album && (song.album.images || song.album.covers)) ||
        undefined;
    if (!image && Array.isArray(imagesArray) && imagesArray.length > 0) {
        const preferred = imagesArray[2] || imagesArray[1] || imagesArray[0];
        image = preferred && (preferred.url || preferred.src);
    }
    if (!image && track.album && typeof track.album.image === 'string') {
        image = track.album.image;
    }
    if (!image) {
        image = 'https://via.placeholder.com/60x60/333/fff?text=🎵';
    }

    let durationSeconds =
        track.duration ||
        track.length ||
        track.time ||
        track.duration_seconds ||
        0;
    const durationMs = track.duration_ms || (track.duration && track.duration.ms);
    if (!durationSeconds && durationMs) {
        durationSeconds = Math.round(Number(durationMs) / 1000);
    }

    const popularity =
        track.popularity ||
        track.rating ||
        track.score ||
        0;

    return {
        title,
        artistsText,
        albumName,
        image,
        durationSeconds,
        popularity,
    };
}

function displaySongs(songs) {
    const tracksContainer = document.getElementById('tracksContainer');
    
    if (!songs || songs.length === 0) {
        tracksContainer.innerHTML = '<li class="no-tracks">Плейлист пуст</li>';
        return;
    }
    
    tracksContainer.innerHTML = '';
    
    songs.forEach((song, index) => {
        const trackItem = document.createElement('li');
        trackItem.className = 'track-item';
        
        const extracted = extractSongFields(song);
        
        trackItem.innerHTML = `
            <div class="track-number">${index + 1}</div>
            <div class="track-main">
                <img src="${extracted.image}" 
                     alt="${extracted.title}" 
                     class="album-art"
                     loading="lazy"
                     onerror="this.src='https://via.placeholder.com/60x60/333/fff?text=🎵'">
                <div class="track-info">
                    <div class="track-name">${extracted.title}</div>
                    <div class="track-artists">${extracted.artistsText}</div>
                    <div class="track-album">${extracted.albumName}</div>
                </div>
            </div>
            <div class="track-meta">
                <div class="duration">${formatDuration(extracted.durationSeconds)}</div>
                <div class="popularity">♪ ${extracted.popularity}</div>
            </div>
        `;
        
        tracksContainer.appendChild(trackItem);
    });
}

function updateStats(songs) {
    const statsContainer = document.getElementById('statsContainer');
    
    if (!songs || songs.length === 0) {
        statsContainer.innerHTML = '';
        return;
    }
    
    const totalTracks = songs.length;
    const totalDuration = songs.reduce((sum, song) => {
        const { durationSeconds } = extractSongFields(song);
        return sum + (Number(durationSeconds) || 0);
    }, 0);
    const formattedDuration = formatTotalDuration(totalDuration);
    
    statsContainer.innerHTML = `
        <div class="total-tracks">Всего треков: ${totalTracks}</div>
        <div class="total-duration">Общая длительность: ${formattedDuration}</div>
    `;
}

function displayError(message) {
    const tracksContainer = document.getElementById('tracksContainer');
    tracksContainer.innerHTML = `<li class="no-tracks">${message}</li>`;
    
    const statsContainer = document.getElementById('statsContainer');
    statsContainer.innerHTML = '';
}

function playTrack(index) {
    console.log(`Воспроизведение трека ${index + 1}`);
    alert(`Воспроизведение трека ${index + 1}`);
}

document.addEventListener('DOMContentLoaded', fetchData);
