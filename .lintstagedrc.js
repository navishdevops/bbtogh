module.exports = {
    '**/*.js': () => [
        'npx gulp',
        'git add dist/*'
    ]
}