# カレンダー日記アプリ（Supabase連携）

## 📌 概要
JavaScriptとSupabaseを用いた、祝日対応のカレンダー日記アプリ。  
日付を選択して日記を記録・訂正・削除でき、月別一覧も表示可能。  
GitHub Pagesで公開すれば、どのデバイスからでもアクセス可能。

## 🧰 技術構成
- HTML / CSS / JavaScript
- Supabase（データベース）Mitsumasa　test　に接続している。
- https://supabase.com/   Githubアカウント名でログイン
- mitsumasa@xqd.biglobe.ne.jp  Pass 31210691mn
- 国民の祝日API（https://holidays-jp.github.io/）
- GitHub Pages（ホスティング）

## 🎯 主な機能
- カレンダー表示（祝日・土日色分け）
- 日記の保存・訂正・削除（Supabase連携）
- 月別一覧表示（横並び・100文字制限）
- 当日・選択日の視覚強調
- 日付ズレ防止（toLocalISO）
- 月末の「次月飛び越え」バグ修正済み

## 🖥️ UI設計
- 暖色系背景（#fff8dc）
- 中央揃えレイアウト
- モバイル対応（max-width, box-sizing）
- 小型ボタン・横並びレイアウト（.entry-row）

## 📦 ファイル構成
- index.html
- diary.js
- style.css(index.html内に記述済み)


## 🚀 今後の展望
- タグ分類・検索機能
- Markdownエクスポート
- 認証付きユーザー別日記管理
- GitHub Pagesへの公開
