# household-budget-app

家計簿アプリ

日々の収入と支出を記録・管理するためのWebアプリケーションです。

**公開URL：** https://kurasi-budget.com

## アプリケーション概要

収入・支出の登録、一覧表示、削除などを行い、日々のお金の流れを管理できる家計簿アプリです。

フロントエンド、バックエンド、データベースを分離した構成で開発し、AWS上のEC2インスタンスにデプロイしています。

## 使用技術

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Python
- FastAPI

### Database
- PostgreSQL 16

### Infrastructure
- AWS EC2（Amazon Linux 2023）
- Amazon S3（データベースバックアップ）
- AWS IAM（EC2用IAMロール）
- Docker
- Docker Compose
- Nginx
- Let's Encrypt（HTTPS証明書）
- Certbot

## 主な機能

- 収入・支出の登録
- 収入・支出の一覧表示
- カテゴリ別の管理
- 合計金額と収支残高の表示
- 登録データの削除
- PostgreSQLによるデータ保存
- REST APIによるフロントエンドとバックエンドの連携

## インフラ構成

AWS EC2上にDocker環境を構築し、各コンテナを連携させてアプリケーションを稼働させています。

- EC2：アプリケーションの実行環境
- Nginx：HTTP/HTTPS通信の受付、静的ファイル配信、APIへのリバースプロキシ
- FastAPI：バックエンドAPI
- PostgreSQL：データベース
- Amazon S3：データベースバックアップの保管
- Docker Volume：PostgreSQLのデータ永続化
- Certbot：HTTPS証明書の取得・更新

独自ドメインを取得し、Let's Encryptを利用してHTTPS化しています。

## バックアップ・セキュリティ

### データベースバックアップ

- PostgreSQLのデータをpg_dumpでSQL形式にバックアップ
- EC2内にバックアップファイルを保存
- AWS CLIを利用してAmazon S3へアップロード
- cronによる毎日の自動バックアップを設定（毎日3:30）
- S3のライフサイクルルールにより、30日経過したオブジェクトを自動削除
- バックアップファイルからテスト用データベースへの復元を確認

### IAMによるアクセス管理

- EC2にIAMロールを割り当て
- 専用IAMポリシーによるS3へのアクセス制御
- 指定したバックアップ用バケットに権限を限定
- アクセスキーをEC2内に保存せずにAWS認証を実施

### HTTPS

- Let's EncryptによるSSL/TLS証明書の取得
- Certbotによる証明書の自動更新処理を設定
- cronにより毎日3:00に証明書の更新チェックを実行
- 証明書更新時はNginxを再読み込みするよう設定

## 自動運用

cronを利用して、以下の処理を毎日自動実行するよう設定しています。

| 実行時刻（JST） | 処理内容 |
|---|---|
| 3:00 | SSL/TLS証明書の更新チェック |
| 3:30 | PostgreSQLのバックアップとS3へのアップロード |

自動実行後はログファイルに処理結果を記録し、定期実行が正常に動作することを確認しています。

## 開発目的

将来クラウドエンジニアとして働くことを目標に、資格取得による知識だけでなく、実際にシステムを構築・運用する経験を積むために開発しました。

本アプリの開発では、ChatGPTを活用してコードの作成や構成の検討を進めました。生成されたコードをそのまま使用するだけでなく、処理の流れや各技術の役割について一つずつ確認し、理解を深めながら開発に取り組みました。

フロントエンド、バックエンド、データベース、AWSインフラまで、Webアプリケーション全体の仕組みを実践を通して学ぶことを目的としています。

## 今後の改善予定

- エラーハンドリングの改善
- アプリケーションの機能・UI改善
- CloudWatchなどを利用した運用監視の強化

## AWS構成図

```mermaid
flowchart TB
    User["ユーザー"]
    DNS["ドメイン<br/>kurasi-budget.com"]
    EIP["Elastic IP"]
    SG["Security Group<br/>80 / 443"]

    subgraph AWS["AWS"]
        subgraph EC2["EC2 - Amazon Linux 2023"]
            subgraph Docker["Docker Compose"]
                Nginx["Nginx<br/>Webサーバー・リバースプロキシ"]
                Frontend["Frontend<br/>HTML / CSS / JavaScript"]
                API["FastAPI<br/>バックエンド"]
                DB[("PostgreSQL 16<br/>データベース")]
                Volume[("Docker Volume<br/>postgres_data")]
                Certbot["Certbot<br/>HTTPS証明書の取得・更新"]
            end

            Cron["cron<br/>定期実行"]
            Renew["証明書更新スクリプト"]
            Backup["バックアップスクリプト<br/>pg_dump"]
            LocalBackup["EC2内のバックアップファイル"]
        end

        S3["Amazon S3<br/>バックアップ保存"]
        IAM["IAMロール<br/>S3アクセス権限"]
    end

    User --> DNS
    DNS --> EIP
    EIP --> SG
    SG --> Nginx

    Nginx --> Frontend
    Frontend -->|"API通信"| Nginx
    Nginx -->|"リバースプロキシ"| API
    API --> DB
    DB --> Volume

    Cron --> Renew
    Renew --> Certbot
    Renew -.->|"証明書更新時にNginxを再読み込み"| Nginx

    Cron --> Backup
    Backup -->|"pg_dump"| DB
    Backup --> LocalBackup
    LocalBackup -->|"AWS CLIでアップロード"| S3
    IAM -.->|"アクセス許可"| S3
```