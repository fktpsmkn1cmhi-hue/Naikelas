<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <title>Naikelas — Peta Karier &amp; Skill Siap Kerja</title>
        <link rel="icon" type="image/jpeg" href="/logo/naikelas-icon.jpg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Handjet:ELGR,ELSH,wght@1..2,2..6,500..700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
            rel="stylesheet"
        />
        @viteReactRefresh
        @vite(['resources/js/sdm/main.jsx'])
    </head>
    <body>
        <div id="root"></div>
    </body>
</html>
