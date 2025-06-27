git pull origin preprod
make frontend-bash
npm run build
git add .
git reset .htaccess
git commit -m "MAJ $(date '+%Y-%m-%d %H:%M:%S')"
git push origin preprod
ssh rnadevmg@91.204.209.202
cd domains/preprod-asako.rna-dev.mg/public_html/asako/ || exit
git pull origin preprod
EOF