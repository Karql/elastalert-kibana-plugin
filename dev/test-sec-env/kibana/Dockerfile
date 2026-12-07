FROM docker.elastic.co/kibana/kibana:8.19.21

COPY ./plugins/elastalertKibanaPlugin-8.19.21.zip plugins/
RUN ./bin/kibana-plugin install file:////usr/share/kibana/plugins/elastalertKibanaPlugin-8.19.21.zip
