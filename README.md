# TypeDance -Minuit-!!

パリの時計が止まった真夜中。時計師見習いのルシアンとメイドのコレットは、白い袖の人影を追って温室へ。星を踏み、踊り、時には言い返しながら、七つの舞台を駆け抜けます。

**[ゲーム一式をダウンロード](https://github.com/Nkent46/typedance-minuit/raw/refs/heads/main/dist/TypeDance-Minuit.zip)**　｜　[遊び方](README.txt)　｜　[実況・配信について](STREAMING.txt)

## 遊び方

1. ZIP を展開し、PC の Chrome または Edge で `index.html` を開きます。オフラインで遊べます。
2. 日本語か English を選び、A / D で主人公を決めます。最初は第1章の Story Mode がおすすめです。
3. 会話のあとで練習できます。Esc で本番に進めます。

| 場面 | 操作 |
|---|---|
| 移動 | W・A・S・D で星の中心へ。近いほど加点されます。 |
| ダンス | 音符が輪と重なったら J・K・L・; を入力します。 |
| 口論 | 空白には Space を使い、英語の返事をタイプします。時間内に入力できた分だけ得点になります。 |

## 参考にしてくださった方へ

作品づくりでこのゲームを参考にしていただいた場合は、どこかに「TypeDance -Minuit-!! を参考にしました」とひと言添えていただけるとうれしいです。**この紹介は任意です。** コードを複製・再配布する際の [MIT ライセンス](LICENSE.txt) の表示条件とは別です。

If this game helped inspire your project, a note mentioning TypeDance -Minuit-!! would make us happy. This acknowledgment is optional. The MIT notice requirements still apply to copies or substantial portions of the code.

## リポジトリの内容

- [ブラウザー用操作ガイド](docs/index.html) は `docs/` 以下だけで閲覧できます。GitHub Pages 用の静的ページです。
- [日本語の設計書](PLAN_JPN.pdf) と [English design document](PLAN.pdf) に構成と検証方法をまとめました。
- 開発用の `index.html` は同じフォルダーのスクリプト、スタイル、画像と音楽を読み込みます。
- `node r1_offline_release.cjs dist` で元の素材をそのまま埋め込んだ ZIP を作れます。Node.js と Python 3 を使用します。Python のパスは環境変数 `PYTHON` で指定できます。
- ブラウザー試験には Playwright と Chrome または Edge を使います。[テスト一覧](tests/) を参照してください。

プログラムは MIT ライセンスです。作画・音楽・シナリオ・譜面の扱いは [実況・配信ガイドライン](STREAMING.txt) をご覧ください。

[両主人公・全7章の等速プレイ確認](VERIFY_JPN.md)
