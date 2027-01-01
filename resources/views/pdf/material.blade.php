<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Materi Level {{ $level->level }} — {{ $level->title }}</title>
    <style>
        body { font-family: 'Helvetica', 'Arial', sans-serif; font-size: 12px; color: #1a1a1a; line-height: 1.6; margin: 0; padding: 20px; }
        h1 { font-size: 20px; margin-bottom: 4px; color: #1e3a5f; }
        h2 { font-size: 16px; margin-top: 20px; margin-bottom: 8px; color: #1e3a5f; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
        .meta { font-size: 11px; color: #666; margin-bottom: 16px; }
        .skill-badge { display: inline-block; background: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 4px; font-size: 10px; margin: 2px 2px 2px 0; }
        .section { margin-bottom: 16px; }
        .footer { margin-top: 30px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 10px; color: #999; text-align: center; }
    </style>
</head>
<body>
    <h1>Level {{ $level->level }}: {{ $level->title }}</h1>
    <div class="meta">
        Track: {{ $roadmap->track_name }} &middot;
        Durasi: {{ $level->weeks }} minggu &middot;
        Status: {{ $level->status }}
    </div>

    @if($level->description)
        <div class="section">
            <h2>Deskripsi</h2>
            <p>{{ $level->description }}</p>
        </div>
    @endif

    @if($level->koko_reason)
        <div class="section">
            <h2>Alasan Sky</h2>
            <p>{{ $level->koko_reason }}</p>
        </div>
    @endif

    @php
        $skills = is_array($level->target_skills) ? $level->target_skills : json_decode($level->target_skills ?? '[]', true);
    @endphp
    @if(!empty($skills))
        <div class="section">
            <h2>Target Keterampilan</h2>
            @foreach($skills as $skill)
                <span class="skill-badge">{{ $skill }}</span>
            @endforeach
        </div>
    @endif

    @if(!empty($materials))
        <div class="section">
            <h2>Materi Pembelajaran</h2>
            @foreach($materials as $item)
                <div style="margin-bottom: 10px; padding: 8px; background: #f9f9f9; border-radius: 4px;">
                    <strong>{{ $item['title'] ?? 'Materi' }}</strong>
                    @if(!empty($item['type']))
                        <span style="font-size: 10px; color: #888;">({{ $item['type'] }})</span>
                    @endif
                    @if(!empty($item['content']))
                        <p style="margin: 4px 0 0;">{{ $item['content'] }}</p>
                    @endif
                </div>
            @endforeach
        </div>
    @endif

    <div class="footer">
        Naikelas — Dicetak {{ now()->translatedFormat('d F Y H:i') }}
    </div>
</body>
</html>
