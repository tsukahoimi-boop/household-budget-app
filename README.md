# household-budget-app

家計簿アプリ  
日々の収入と支出を記録・管理するためのWebアプリケーションです。

## 使用技術

### Frontend
- HTML
- CSS
- JavaScript
- localStorage

### Backend・Infrastructure
- Python（FastAPI）
- PostgreSQL
- Docker
- AWS（今後の構築予定）

## 主な機能

- 収入・支出の登録
- 収入・支出の一覧表示
- 合計金額と収支残高の表示
- 登録データの削除
- localStorageによるデータの保存・復元

## 開発目的

将来クラウドエンジニアとして働くことを目標に、資格取得による知識だけでなく、実際にコードを書いてシステムを構築する経験を積むために開発しました。

これまでIT資格の学習を中心に取り組んできましたが、実際の開発現場で必要となるプログラミングやWebアプリケーションの仕組みについて、実践を通して理解したいと考えました。

本アプリの開発では、フロントエンドからバックエンド、データベースまで、Webアプリケーションの基本的な構成を体系的に学ぶことを目的としています。

開発中はChatGPTを学習補助として活用し、コードの意味や処理の流れを確認しながら、一つずつ実装を進めました。

## 起動方法

### 1. リポジトリをクローン

git clone https://github.com/tsukahoimi-boop/household-budget-app.git

### 2. frontendディレクトリへ移動

```bash
cd household-budget-app/frontend
```

### 3. Pythonの簡易HTTPサーバーを起動

```bash
python -m http.server 8000
```

### 4. ブラウザでアクセス

http://localhost:8000

ブラウザでアクセスすると、家計簿アプリが表示されます。